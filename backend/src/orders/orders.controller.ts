import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  ParseIntPipe,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiResponse,
} from '@nestjs/swagger';
import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@ApiTags('Orders')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  // POST /api/orders — order place karannawa
  @Post()
  @ApiOperation({ summary: 'Place a new order from cart' })
  @ApiResponse({ status: 201, description: 'Order placed successfully' })
  @ApiResponse({ status: 400, description: 'Empty cart or insufficient stock' })
  createOrder(
    @CurrentUser() user: any,
    @Body() createOrderDto: CreateOrderDto,
  ) {
    return this.ordersService.createOrder(user.id, createOrderDto);
  }

  // GET /api/orders/my-orders — customer own orders
  @Get('my-orders')
  @ApiOperation({ summary: 'Get my orders' })
  getMyOrders(@CurrentUser() user: any) {
    return this.ordersService.getMyOrders(user.id);
  }

  // GET /api/orders/:id — single order
  @Get(':id')
  @ApiOperation({ summary: 'Get order by ID' })
  getOrderById(
    @CurrentUser() user: any,
    @Param('id', ParseIntPipe) orderId: number,
  ) {
    const isAdmin = user.role === Role.ADMIN;
    return this.ordersService.getOrderById(orderId, user.id, isAdmin);
  }

  // GET /api/orders — admin only — all orders
  @Get()
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Get all orders (Admin only)' })
  getAllOrders() {
    return this.ordersService.getAllOrders();
  }

  // PATCH /api/orders/:id/status — admin only
  @Patch(':id/status')
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Update order status (Admin only)' })
  updateOrderStatus(
    @Param('id', ParseIntPipe) orderId: number,
    @Body() updateOrderStatusDto: UpdateOrderStatusDto,
  ) {
    return this.ordersService.updateOrderStatus(orderId, updateOrderStatusDto);
  }

  // GET /api/orders/admin/dashboard — admin only
  @Get('admin/dashboard')
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Get dashboard summary (Admin only)' })
  getDashboardSummary() {
    return this.ordersService.getDashboardSummary();
  }
}