import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from './entities/product.entity';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { ProductQueryDto } from './dto/product-query.dto';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
  ) {}

  // All products — search, filter, sort, pagination support
  async findAll(query: ProductQueryDto): Promise<{
    data: Product[];
    total: number;
    page: number;
    lastPage: number;
  }> {
    const { search, categoryId, sort, page = 1, limit = 12 } = query;

    const qb = this.productRepository
      .createQueryBuilder('product')
      .leftJoinAndSelect('product.category', 'category');

    // Search by name
    if (search) {
      qb.andWhere('product.name LIKE :search', { search: `%${search}%` });
    }

    // Filter by category
    if (categoryId) {
      qb.andWhere('product.categoryId = :categoryId', { categoryId });
    }

    // Sort
    if (sort === 'price_asc') {
      qb.orderBy('product.price', 'ASC');
    } else if (sort === 'price_desc') {
      qb.orderBy('product.price', 'DESC');
    } else {
      // Default: latest first
      qb.orderBy('product.createdAt', 'DESC');
    }

    // Pagination
    const total = await qb.getCount();
    const data = await qb
      .skip((page - 1) * limit)
      .take(limit)
      .getMany();

    return {
      data,
      total,
      page,
      lastPage: Math.ceil(total / limit),
    };
  }

  // Single product by ID
  async findOne(id: number): Promise<Product> {
    const product = await this.productRepository.findOne({
      where: { id },
      relations: ['category'],
    });
    if (!product) {
      throw new NotFoundException(`Product #${id} not found`);
    }
    return product;
  }

  // Create product
  async create(createProductDto: CreateProductDto): Promise<Product> {
    const product = this.productRepository.create(createProductDto);
    return this.productRepository.save(product);
  }

  // Update product
  async update(id: number, updateProductDto: UpdateProductDto): Promise<Product> {
    const product = await this.findOne(id);
    Object.assign(product, updateProductDto);
    return this.productRepository.save(product);
  }

  // Delete product
  async remove(id: number): Promise<{ message: string }> {
    const product = await this.findOne(id);
    await this.productRepository.remove(product);
    return { message: `Product #${id} deleted successfully` };
  }

  // Stock decrease karannawa (order place waladi use wenawa)
  async decreaseStock(id: number, quantity: number): Promise<void> {
    const product = await this.findOne(id);
    if (product.stock < quantity) {
      throw new Error(`Insufficient stock for product: ${product.name}`);
    }
    product.stock -= quantity;
    await this.productRepository.save(product);
  }
}