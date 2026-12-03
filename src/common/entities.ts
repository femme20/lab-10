import { Column, Entity, PrimaryColumn, PrimaryGeneratedColumn } from 'typeorm';
import { Role } from './roles';

@Entity('users')
export class UserEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  name!: string;

  @Column({ unique: true })
  email!: string;

  @Column()
  passwordHash!: string;

  @Column({ type: 'varchar', default: 'customer' })
  role!: Role;
}

@Entity('products')
export class ProductEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  name!: string;

  @Column('float')
  price!: number;

  @Column()
  image!: string;

  @Column()
  category!: string;

  @Column('text')
  description!: string;
}

@Entity('cart_items')
export class CartItemEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  userId!: number;

  @Column()
  productId!: number;

  @Column()
  quantity!: number;
}

@Entity('orders')
export class OrderEntity {
  @PrimaryColumn()
  id!: string;

  @Column()
  userId!: number;

  @Column()
  createdAt!: string;

  @Column('jsonb')
  shipping!: {
    fullName: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    postalCode: string;
  };

  @Column('jsonb')
  items!: Array<{
    productId: number;
    quantity: number;
    product: {
      id: number;
      name: string;
      price: number;
      image: string;
      category: string;
      description: string;
    };
    lineTotal: number;
  }>;

  @Column('float')
  subtotal!: number;

  @Column('float')
  shippingCost!: number;

  @Column('float')
  total!: number;

  @Column()
  count!: number;

  @Column()
  status!: string;

  @Column()
  paymentMethod!: string;
}

@Entity('reviews')
export class ReviewEntity {
  @PrimaryColumn()
  id!: string;

  @Column({ type: 'int', nullable: true })
  userId?: number;

  @Column()
  name!: string;

  @Column()
  rating!: number;

  @Column('text')
  comment!: string;

  @Column()
  createdAt!: string;
}

@Entity('refresh_sessions')
export class RefreshSessionEntity {
  @PrimaryColumn()
  id!: string;

  @Column()
  userId!: number;

  @Column({ type: 'varchar', nullable: true })
  refreshTokenHash!: string | null;

  @Column('bigint')
  expiresAt!: number;

  @Column({ default: false })
  revoked!: boolean;
}
