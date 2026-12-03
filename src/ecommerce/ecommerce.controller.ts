import { Body, Controller, Delete, Get, Param, Patch, Post, Put, Req } from '@nestjs/common';
import { AuthenticatedRequest } from '../common/http-request';
import { PositiveIdPipe } from '../common/pipes/positive-id.pipe';
import { Public } from '../common/public.decorator';
import { Role } from '../common/roles';
import { Roles } from '../common/roles.decorator';
import {
  AddToCartDto,
  CheckoutDto,
  CreateProductDto,
  CreateReviewDto,
  UpdateCartDto,
} from './dto/ecommerce.dto';
import { EcommerceService } from './ecommerce.service';

@Controller()
export class EcommerceController {
  constructor(private readonly ecommerce: EcommerceService) {}

  // --- Products ---
  @Public()
  @Get('products')
  getProducts() {
    return this.ecommerce.getProducts();
  }

  @Post('products')
  @Roles(Role.ADMIN)
  createProduct(@Body() dto: CreateProductDto) {
    return this.ecommerce.createProduct(dto);
  }

  // --- Cart (Authenticated Customer or Admin) ---
  @Get('cart')
  @Roles(Role.CUSTOMER, Role.ADMIN)
  getCart(@Req() req: AuthenticatedRequest) {
    return this.ecommerce.getCart(req.currentUser!.id);
  }

  @Post('cart')
  @Roles(Role.CUSTOMER, Role.ADMIN)
  addToCart(@Req() req: AuthenticatedRequest, @Body() dto: AddToCartDto) {
    return this.ecommerce.addToCart(req.currentUser!.id, dto);
  }

  @Put('cart/:productId')
  @Patch('cart/:productId')
  @Roles(Role.CUSTOMER, Role.ADMIN)
  updateCart(
    @Req() req: AuthenticatedRequest,
    @Param('productId', PositiveIdPipe) productId: number,
    @Body() dto: UpdateCartDto,
  ) {
    return this.ecommerce.updateCart(req.currentUser!.id, productId, dto);
  }

  @Delete('cart/:productId')
  @Roles(Role.CUSTOMER, Role.ADMIN)
  removeCartItem(
    @Req() req: AuthenticatedRequest,
    @Param('productId', PositiveIdPipe) productId: number,
  ) {
    return this.ecommerce.removeFromCart(req.currentUser!.id, productId);
  }

  // --- Checkout & Orders ---
  @Post('checkout')
  @Roles(Role.CUSTOMER, Role.ADMIN)
  checkout(@Req() req: AuthenticatedRequest, @Body() dto: CheckoutDto) {
    return this.ecommerce.checkout(req.currentUser!.id, dto);
  }

  @Get('orders')
  @Roles(Role.CUSTOMER, Role.ADMIN)
  getMyOrders(@Req() req: AuthenticatedRequest) {
    return this.ecommerce.getMyOrders(req.currentUser!.id);
  }

  @Get('orders/all')
  @Roles(Role.ADMIN)
  getAllOrders() {
    return this.ecommerce.getAllOrders();
  }

  // --- Reviews ---
  @Public()
  @Get('reviews')
  getReviews() {
    return this.ecommerce.getReviews();
  }

  @Post('reviews')
  @Roles(Role.CUSTOMER, Role.ADMIN)
  addReview(@Req() req: AuthenticatedRequest, @Body() dto: CreateReviewDto) {
    return this.ecommerce.addReview(req.currentUser!, dto);
  }
}
