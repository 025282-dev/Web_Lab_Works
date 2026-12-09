import type { Pool } from 'pg';
import type {
  Lot,
  LotCategory,
  LotListQuery,
  LotSortField,
  LotStatus,
} from '../types/lot.js';
import type {
  ILotRepository,
  NewLotData,
  PaginatedLotsData,
  UpdateLotData,
} from './lot.repository.js';

interface LotRow {
  id: number;
  title: string;
  description: string;
  category: LotCategory;
  status: LotStatus;
  image_url: string;
  starting_price: string;
  current_price: string;
}

const SORT_COLUMNS: Record<LotSortField, string> = {
  id: 'id',
  title: 'title',
  startingPrice: 'starting_price',
  currentPrice: 'current_price',
};

const SELECT_COLUMNS = `
  id,
  title,
  description,
  category,
  status,
  image_url,
  starting_price,
  current_price
`;

function mapRowToLot(row: LotRow): Lot {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    category: row.category,
    status: row.status,
    imageUrl: row.image_url,
    startingPrice: Number(row.starting_price),
    currentPrice: Number(row.current_price),
  };
}

export class PostgresLotRepository implements ILotRepository {
  private readonly pool: Pool;

  constructor(pool: Pool) {
    this.pool = pool;
  }

  async findAll(query: LotListQuery): Promise<PaginatedLotsData> {
    const conditions: string [] = [];
    const values: unknown[] = [];

    if (query.category) {
        values.push(query.category);
        conditions.push(`category = $${values.length}`);
    }

    if (query.status) {
        values.push(query.status);
        conditions.push(`status = $${values.length}`);
    }

    if (query.search) {
        values.push(`%${query.search}%`);
        const idx = values.length;
        conditions.push(`(title ILIKE $${idx} OR description ILIKE $${idx})`);
    }

    const whereClause =
        conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const countResult = await this.pool.query<{ total: number }>(
      `SELECT COUNT(*)::int AS total FROM lots ${whereClause}`,
      values
    );
    const total = countResult.rows[0]?.total ?? 0;

    const sortColumn = SORT_COLUMNS[query.sortBy];
    const sortDirection = query.order === 'desc' ? 'DESC' : 'ASC';
    const offset = (query.page - 1) * query.limit;

    const dataValues = [...values, query.limit, offset];
    const limitParam = values.length + 1;
    const offsetParam = values.length + 2;

    const dataResult = await this.pool.query<LotRow>(
      `SELECT ${SELECT_COLUMNS}
       FROM lots
       ${whereClause}
       ORDER BY ${sortColumn} ${sortDirection}
       LIMIT $${limitParam} OFFSET $${offsetParam}`,
      dataValues
    );

    return {
        data: dataResult.rows.map(mapRowToLot),
        total,
    };
  }

  async findById(id: number): Promise<Lot | null> {
      const result = await this.pool.query<LotRow>(
        `SELECT ${SELECT_COLUMNS} FROM lots WHERE id = $1`,
        [id]

      );
      const row = result.rows[0];
      return row ? mapRowToLot(row) : null;
  }

  async create(data: NewLotData): Promise<Lot> {
    const result = await this.pool.query<LotRow>(
        `INSERT INTO lots (title, description, category, status, image_url, starting_price, current_price)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         RETURNING ${SELECT_COLUMNS}`,
         [
            data.title,
            data.description,
            data.category,
            data.status,
            data.imageUrl,
            data.startingPrice,
            data.currentPrice,
         ]
    );

    const row = result.rows[0];
    if (!row) {
        throw new Error ('Failed to create lot');
    }
    return mapRowToLot(row);
  }

  async update(id: number, data: UpdateLotData): Promise<Lot | null> {
      const updates: string[] = [];
      const values: unknown[] = [];

      const addField = (column: string, value: unknown) => {
      if (value !== undefined) {
        values.push(value);
        updates.push(`${column} = $${values.length}`);
      }
    };

    addField('title', data.title);
    addField('description', data.description);
    addField('category', data.category);
    addField('status', data.status);
    addField('image_url', data.imageUrl);
    addField('starting_price', data.startingPrice);
    addField('current_price', data.currentPrice);

    if (updates.length === 0) {
      return this.findById(id);
    } 

    values.push(id);
    const idParam = values.length;

    const result = await this.pool.query<LotRow>(
        `UPDATE lots
         SET ${updates.join(', ')}
         WHERE id = $${idParam}
         RETURNING ${SELECT_COLUMNS}`,
        values
    );
    const row = result.rows[0];
    return row ? mapRowToLot(row) : null;
  }

  async delete(id: number): Promise<boolean> {
    const result = await this.pool.query('DELETE FROM lots WHERE id = $1', [id]);
    return (result.rowCount ?? 0) > 0;
  }  
}

