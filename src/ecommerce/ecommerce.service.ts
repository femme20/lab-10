import { Injectable } from '@nestjs/common';
import { SafeUser } from '../common/models';
import { StoreService } from '../store/store.service';
import {
  AddToCartDto,
  CheckoutDto,
  CreateProductDto,
  CreateReviewDto,
  UpdateCartDto,
} from './dto/ecommerce.dto';

@Injectable()
export class EcommerceService {
  constructor(private readonly store: StoreService) {}

  getProducts() {
    return this.store.allProducts();
  }

  createProduct(dto: CreateProductDto) {
    return this.store.addProduct(dto);
  }

  getCart(userId: number) {
    return this.store.getCartView(userId);
  }

  addToCart(userId: number, dto: AddToCartDto) {
    return this.store.addToCart(userId, dto.productId, dto.quantity);
  }

  updateCart(userId: number, productId: number, dto: UpdateCartDto) {
    return this.store.updateCartQuantity(userId, productId, dto.quantity);
  }

  removeFromCart(userId: number, productId: number) {
    return this.store.removeCartItem(userId, productId);
  }

  checkout(userId: number, dto: CheckoutDto) {
    return this.store.checkout(userId, dto);
  }

  getMyOrders(userId: number) {
    return this.store.getOrdersForUser(userId);
  }

  getAllOrders() {
    return this.store.allOrders();
  }

  getReviews() {
    return this.store.allReviews();
  }

  addReview(user: SafeUser, dto: CreateReviewDto) {
    return this.store.addReview(user, dto.rating, dto.comment);
  }
}
