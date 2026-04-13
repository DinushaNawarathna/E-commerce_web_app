import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Cart } from './entities/cart.entity';
import { CartItem } from './entities/cart-item.entity';
import { ProductsService } from '../products/products.service';
import { AddToCartDto } from './dto/add-to-cart.dto';
import { UpdateCartItemDto } from './dto/update-cart-item.dto';

@Injectable()
export class CartService {
  constructor(
    @InjectRepository(Cart)
    private readonly cartRepository: Repository<Cart>,

    @InjectRepository(CartItem)
    private readonly cartItemRepository: Repository<CartItem>,

    private readonly productsService: ProductsService,
  ) {}

  // User ge cart eka gannawa — nattam create karannawa
  async getOrCreateCart(userId: number): Promise<Cart> {
    let cart = await this.cartRepository.findOne({
      where: { userId },
      relations: ['items', 'items.product'],
    });

    if (!cart) {
      cart = this.cartRepository.create({ userId });
      await this.cartRepository.save(cart);
    }

    return cart;
  }

  // Cart eka + total price calculate karala return karannawa
  async getCart(userId: number): Promise<any> {
    const cart = await this.getOrCreateCart(userId);

    // Total price calculate karannawa
    const total = cart.items.reduce((sum, item) => {
      return sum + Number(item.product.price) * item.quantity;
    }, 0);

    return {
      id: cart.id,
      userId: cart.userId,
      items: cart.items.map((item) => ({
        id: item.id,
        productId: item.productId,
        quantity: item.quantity,
        product: {
          id: item.product.id,
          name: item.product.name,
          price: item.product.price,
          imageUrl: item.product.imageUrl,
          stock: item.product.stock,
        },
        subtotal: Number(item.product.price) * item.quantity,
      })),
      total: Number(total.toFixed(2)),
      itemCount: cart.items.length,
    };
  }

  // Cart eka ta product add karannawa
  async addToCart(userId: number, addToCartDto: AddToCartDto): Promise<any> {
    const { productId, quantity } = addToCartDto;

    // Product exists + stock check
    const product = await this.productsService.findOne(productId);
    if (product.stock < quantity) {
      throw new BadRequestException(
        `Only ${product.stock} items available in stock`,
      );
    }

    const cart = await this.getOrCreateCart(userId);

    // Product already in cart check
    const existingItem = await this.cartItemRepository.findOne({
      where: { cartId: cart.id, productId },
    });

    if (existingItem) {
      // Already thiynawa nattam quantity update karannawa
      const newQuantity = existingItem.quantity + quantity;

      if (product.stock < newQuantity) {
        throw new BadRequestException(
          `Only ${product.stock} items available in stock`,
        );
      }

      existingItem.quantity = newQuantity;
      await this.cartItemRepository.save(existingItem);
    } else {
      // New item add karannawa
      const cartItem = this.cartItemRepository.create({
        cartId: cart.id,
        productId,
        quantity,
      });
      await this.cartItemRepository.save(cartItem);
    }

    // Updated cart return karannawa
    return this.getCart(userId);
  }

  // Cart item quantity update karannawa
  async updateCartItem(
    userId: number,
    itemId: number,
    updateCartItemDto: UpdateCartItemDto,
  ): Promise<any> {
    const cart = await this.getOrCreateCart(userId);

    // Item eka mey user ge cart eke da check karannawa
    const item = await this.cartItemRepository.findOne({
      where: { id: itemId, cartId: cart.id },
      relations: ['product'],
    });

    if (!item) {
      throw new NotFoundException(`Cart item #${itemId} not found`);
    }

    // Stock check
    if (item.product.stock < updateCartItemDto.quantity) {
      throw new BadRequestException(
        `Only ${item.product.stock} items available in stock`,
      );
    }

    item.quantity = updateCartItemDto.quantity;
    await this.cartItemRepository.save(item);

    return this.getCart(userId);
  }

  // Cart eken item remove karannawa
  async removeCartItem(userId: number, itemId: number): Promise<any> {
    const cart = await this.getOrCreateCart(userId);

    const item = await this.cartItemRepository.findOne({
      where: { id: itemId, cartId: cart.id },
    });

    if (!item) {
      throw new NotFoundException(`Cart item #${itemId} not found`);
    }

    await this.cartItemRepository.remove(item);

    return this.getCart(userId);
  }

  // Cart eka completely clear karannawa (order place karapu gaman)
  async clearCart(userId: number): Promise<void> {
    const cart = await this.getOrCreateCart(userId);
    await this.cartItemRepository.delete({ cartId: cart.id });
  }
}