import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Order } from './entities/order.entity';
import { OrderItem } from './entities/order-item.entity';
import { CartService } from '../cart/cart.service';
import { ProductsService } from '../products/products.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import { OrderStatus } from '../common/enums/order-status.enum';

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order)
    private readonly orderRepository: Repository<Order>,

    @InjectRepository(OrderItem)
    private readonly orderItemRepository: Repository<OrderItem>,

    private readonly cartService: CartService,
    private readonly productsService: ProductsService,
  ) {}

  // Order place karannawa
  async createOrder(
    userId: number,
    createOrderDto: CreateOrderDto,
  ): Promise<Order> {
    // Cart eka gannawa
    const cart = await this.cartService.getCart(userId);

    // Empty cart check
    if (!cart.items || cart.items.length === 0) {
      throw new BadRequestException(
        'Cannot place order with an empty cart',
      );
    }

    // Stock validate karannawa — ekkoma items walata
    for (const item of cart.items) {
      const product = await this.productsService.findOne(item.productId);
      if (product.stock < item.quantity) {
        throw new BadRequestException(
          `Insufficient stock for product: ${product.name}. Available: ${product.stock}`,
        );
      }
    }

    // Order create karannawa
    const order = this.orderRepository.create({
      userId,
      totalPrice: cart.total,
      shippingAddress: createOrderDto.shippingAddress,
      status: OrderStatus.PENDING,
    });

    const savedOrder = await this.orderRepository.save(order);

    // Order items create karannawa
    const orderItems = cart.items.map((item) =>
      this.orderItemRepository.create({
        orderId: savedOrder.id,
        productId: item.productId,
        quantity: item.quantity,
        price: item.product.price, // Current price save karannawa
      }),
    );

    await this.orderItemRepository.save(orderItems);

    // Stock decrease karannawa
    for (const item of cart.items) {
      await this.productsService.decreaseStock(item.productId, item.quantity);
    }

    // Cart clear karannawa
    await this.cartService.clearCart(userId);

    // Full order return karannawa
    const fullOrder = await this.orderRepository.findOne({
      where: { id: savedOrder.id },
      relations: ['items', 'items.product'],
    });

    if (!fullOrder) {
      throw new NotFoundException(`Order #${savedOrder.id} not found`);
    }

    return fullOrder;
  }

  // Customer ge orders gannawa
  async getMyOrders(userId: number): Promise<Order[]> {
    return this.orderRepository.find({
      where: { userId },
      relations: ['items', 'items.product'],
      order: { createdAt: 'DESC' },
    });
  }

  // Single order gannawa — customer own order only
  async getOrderById(orderId: number, userId: number, isAdmin: boolean): Promise<Order> {
    const order = await this.orderRepository.findOne({
      where: { id: orderId },
      relations: ['items', 'items.product', 'user'],
    });

    if (!order) {
      throw new NotFoundException(`Order #${orderId} not found`);
    }

    // Customer own order only — admin ekkoma balanna puluwan
    if (!isAdmin && order.userId !== userId) {
      throw new ForbiddenException('You can only view your own orders');
    }

    return order;
  }

  // Admin — ekkoma orders gannawa
  async getAllOrders(): Promise<Order[]> {
    return this.orderRepository.find({
      relations: ['items', 'items.product', 'user'],
      order: { createdAt: 'DESC' },
    });
  }

  // Admin — order status update karannawa
  async updateOrderStatus(
    orderId: number,
    updateOrderStatusDto: UpdateOrderStatusDto,
  ): Promise<Order> {
    const order = await this.orderRepository.findOne({
      where: { id: orderId },
    });

    if (!order) {
      throw new NotFoundException(`Order #${orderId} not found`);
    }

    order.status = updateOrderStatusDto.status;
    return this.orderRepository.save(order);
  }

  // Admin — dashboard summary
  async getDashboardSummary(): Promise<any> {
    const totalOrders = await this.orderRepository.count();

    const totalSalesResult = await this.orderRepository
      .createQueryBuilder('order')
      .select('SUM(order.totalPrice)', 'total')
      .where('order.status != :status', { status: OrderStatus.CANCELLED })
      .getRawOne();

    const pendingOrders = await this.orderRepository.count({
      where: { status: OrderStatus.PENDING },
    });

    const deliveredOrders = await this.orderRepository.count({
      where: { status: OrderStatus.DELIVERED },
    });

    return {
      totalOrders,
      totalSales: Number(totalSalesResult?.total || 0).toFixed(2),
      pendingOrders,
      deliveredOrders,
    };
  }
}