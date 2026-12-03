import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  OnModuleInit,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import { randomUUID } from 'node:crypto';
import { Repository } from 'typeorm';
import {
  CartItemEntity,
  OrderEntity,
  ProductEntity,
  RefreshSessionEntity,
  ReviewEntity,
  UserEntity,
} from '../common/entities';
import {
  Order,
  Product,
  RefreshSession,
  Review,
  SafeUser,
  User,
} from '../common/models';
import { Role } from '../common/roles';

@Injectable()
export class StoreService implements OnModuleInit {
  constructor(
    @InjectRepository(UserEntity)
    private readonly userRepo: Repository<UserEntity>,
    @InjectRepository(ProductEntity)
    private readonly productRepo: Repository<ProductEntity>,
    @InjectRepository(CartItemEntity)
    private readonly cartRepo: Repository<CartItemEntity>,
    @InjectRepository(OrderEntity)
    private readonly orderRepo: Repository<OrderEntity>,
    @InjectRepository(ReviewEntity)
    private readonly reviewRepo: Repository<ReviewEntity>,
    @InjectRepository(RefreshSessionEntity)
    private readonly sessionRepo: Repository<RefreshSessionEntity>,
  ) {}

  async onModuleInit(): Promise<void> {
    const userCount = await this.userRepo.count();
    if (userCount === 0) {
      await this.seedUser(
        'VVANS Store Admin',
        'admin@vvans.test',
        process.env.DEMO_ADMIN_PASSWORD ?? 'Admin@12345',
        Role.ADMIN,
      );
      await this.seedUser(
        'Ayesha Khan',
        'customer@vvans.test',
        process.env.DEMO_CUSTOMER_PASSWORD ?? 'Customer@12345',
        Role.CUSTOMER,
      );
    }

    const productCount = await this.productRepo.count();
    if (productCount === 0) {
      await this.productRepo.save([
        this.productRepo.create({
          name: 'Vanos',
          price: 120,
          image: 'images/vanos.jpg',
          category: 'Eyeglasses',
          description: 'Classic Frame',
        }),
        this.productRepo.create({
          name: 'Ruby',
          price: 95,
          image: 'images/ruby.jpg',
          category: 'Eyeglasses',
          description: 'Amber Tortoise Frame',
        }),
        this.productRepo.create({
          name: 'Rumi',
          price: 145,
          image: 'images/rumi.jpg',
          category: 'Eyeglasses',
          description: 'Peacock Tortoise Frame',
        }),
        this.productRepo.create({
          name: 'Nisha',
          price: 95,
          image: 'images/nisha.jpg',
          category: 'Eyeglasses',
          description: 'Cat-Eye Frame',
        }),
        this.productRepo.create({
          name: 'Milan',
          price: 135,
          image: 'images/milan.jpg',
          category: 'Sunglasses',
          description: 'Matte Black Frame',
        }),
        this.productRepo.create({
          name: 'Yazdaz',
          price: 110,
          image: 'images/yazdaz.jpg',
          category: 'New Arrivals',
          description: 'Crystal Clear Frame',
        }),
      ]);
    }

    const reviewCount = await this.reviewRepo.count();
    if (reviewCount === 0) {
      await this.reviewRepo.save([
        this.reviewRepo.create({
          id: 'rev-1',
          name: 'Ayesha Khan',
          rating: 5,
          comment:
            'Beautiful frames and very comfortable. Getting prescription lenses included at this price is unmatched.',
          createdAt: '2026-03-01T10:00:00.000Z',
        }),
        this.reviewRepo.create({
          id: 'rev-2',
          name: 'Marcus Vance',
          rating: 5,
          comment:
            'Lightweight, sturdy, and the acetate feels like pure luxury. Wearing the Vanos frame every day at the office.',
          createdAt: '2026-03-05T14:30:00.000Z',
        }),
        this.reviewRepo.create({
          id: 'rev-3',
          name: 'Elena Rostova',
          rating: 5,
          comment:
            'The home try-on was super easy and shipping was incredibly fast. Ruby fits my narrow face perfectly.',
          createdAt: '2026-03-10T09:15:00.000Z',
        }),
      ]);
    }
  }

  private async seedUser(name: string, email: string, password: string, role: Role): Promise<void> {
    const entity = this.userRepo.create({
      name,
      email: email.toLowerCase(),
      passwordHash: await bcrypt.hash(password, 10),
      role,
    });
    await this.userRepo.save(entity);
  }

  // --- Users & Sessions ---
  safe(user: User): SafeUser {
    const { passwordHash: _omitted, ...safeUser } = user;
    return { ...safeUser };
  }

  async findByEmail(email: string): Promise<User | undefined> {
    const user = await this.userRepo.findOne({
      where: { email: email.trim().toLowerCase() },
    });
    return user ?? undefined;
  }

  async findById(id: number): Promise<User | undefined> {
    const user = await this.userRepo.findOne({ where: { id } });
    return user ?? undefined;
  }

  async requireUser(id: number): Promise<User> {
    const user = await this.findById(id);
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async createCustomer(name: string, email: string, password: string): Promise<SafeUser> {
    if (await this.findByEmail(email)) {
      throw new ConflictException('Email is already registered');
    }
    const entity = this.userRepo.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      passwordHash: await bcrypt.hash(password, 10),
      role: Role.CUSTOMER,
    });
    const saved = await this.userRepo.save(entity);
    return this.safe(saved);
  }

  async createSession(userId: number): Promise<RefreshSession> {
    const entity = this.sessionRepo.create({
      id: randomUUID(),
      userId,
      refreshTokenHash: null,
      expiresAt: 0,
      revoked: false,
    });
    const saved = await this.sessionRepo.save(entity);
    return {
      ...saved,
      expiresAt: Number(saved.expiresAt),
    };
  }

  async getActiveSession(sessionId: string): Promise<RefreshSession | undefined> {
    const session = await this.sessionRepo.findOne({ where: { id: sessionId } });
    if (!session) return undefined;
    const expiresAt = Number(session.expiresAt);
    return !session.revoked && expiresAt > Date.now()
      ? { ...session, expiresAt }
      : undefined;
  }

  async saveRefreshToken(sessionId: string, hash: string, expiresAt: number): Promise<void> {
    const session = await this.sessionRepo.findOne({ where: { id: sessionId } });
    if (!session || session.revoked) throw new NotFoundException('Session not found');
    session.refreshTokenHash = hash;
    session.expiresAt = expiresAt;
    await this.sessionRepo.save(session);
  }

  async revokeSession(sessionId: string): Promise<void> {
    const session = await this.sessionRepo.findOne({ where: { id: sessionId } });
    if (session) {
      session.revoked = true;
      session.refreshTokenHash = null;
      await this.sessionRepo.save(session);
    }
  }

  // --- Products ---
  async allProducts(): Promise<Product[]> {
    const list = await this.productRepo.find({ order: { id: 'ASC' } });
    return list.map((p) => ({ ...p }));
  }

  async requireProduct(id: number): Promise<Product> {
    const product = await this.productRepo.findOne({ where: { id } });
    if (!product) throw new NotFoundException('Product not found');
    return { ...product };
  }

  async addProduct(data: Omit<Product, 'id'>): Promise<Product> {
    const entity = this.productRepo.create(data);
    const saved = await this.productRepo.save(entity);
    return { ...saved };
  }

  // --- Cart ---
  async getCartView(userId: number) {
    const rawItems = await this.cartRepo.find({
      where: { userId },
      order: { id: 'ASC' },
    });
    const items = [];
    for (const item of rawItems) {
      const product = await this.requireProduct(item.productId);
      items.push({
        productId: item.productId,
        quantity: item.quantity,
        product,
        lineTotal: product.price * item.quantity,
      });
    }
    const subtotal = items.reduce((sum, i) => sum + i.lineTotal, 0);
    return {
      items,
      subtotal,
      shipping: 0,
      total: subtotal,
      count: items.reduce((sum, i) => sum + i.quantity, 0),
    };
  }

  async addToCart(userId: number, productId: number, quantity: number) {
    await this.requireProduct(productId);
    const existing = await this.cartRepo.findOne({ where: { userId, productId } });
    if (existing) {
      existing.quantity += quantity;
      await this.cartRepo.save(existing);
    } else {
      const created = this.cartRepo.create({ userId, productId, quantity });
      await this.cartRepo.save(created);
    }
    return this.getCartView(userId);
  }

  async updateCartQuantity(userId: number, productId: number, quantity: number) {
    const existing = await this.cartRepo.findOne({ where: { userId, productId } });
    if (!existing) throw new NotFoundException('Cart item not found');
    if (quantity <= 0) {
      await this.cartRepo.remove(existing);
    } else {
      existing.quantity = quantity;
      await this.cartRepo.save(existing);
    }
    return this.getCartView(userId);
  }

  async removeCartItem(userId: number, productId: number) {
    const existing = await this.cartRepo.findOne({ where: { userId, productId } });
    if (!existing) throw new NotFoundException('Cart item not found');
    await this.cartRepo.remove(existing);
    return this.getCartView(userId);
  }

  // --- Orders ---
  async checkout(
    userId: number,
    shipping: {
      fullName: string;
      email: string;
      phone: string;
      address: string;
      city: string;
      postalCode: string;
    },
  ): Promise<Order> {
    const view = await this.getCartView(userId);
    if (view.items.length === 0) {
      throw new BadRequestException('Your cart is empty');
    }
    const entity = this.orderRepo.create({
      id: randomUUID(),
      userId,
      createdAt: new Date().toISOString(),
      shipping,
      items: view.items,
      subtotal: view.subtotal,
      shippingCost: 0,
      total: view.total,
      count: view.count,
      status: 'Placed',
      paymentMethod: 'Cash on delivery (demo)',
    });
    const saved = await this.orderRepo.save(entity);
    await this.cartRepo.delete({ userId });
    return { ...saved };
  }

  async getOrdersForUser(userId: number): Promise<Order[]> {
    const list = await this.orderRepo.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
    return list.map((o) => ({ ...o }));
  }

  async allOrders(): Promise<Order[]> {
    const list = await this.orderRepo.find({ order: { createdAt: 'DESC' } });
    return list.map((o) => ({ ...o }));
  }

  // --- Reviews ---
  async allReviews(): Promise<Review[]> {
    const list = await this.reviewRepo.find({ order: { createdAt: 'ASC' } });
    return list.map((r) => ({ ...r }));
  }

  async addReview(user: SafeUser, rating: number, comment: string): Promise<Review> {
    const entity = this.reviewRepo.create({
      id: randomUUID(),
      userId: user.id,
      name: user.name,
      rating,
      comment,
      createdAt: new Date().toISOString(),
    });
    const saved = await this.reviewRepo.save(entity);
    return { ...saved };
  }
}
