import { pool } from './pool.js';

const SEED_LOTS = [
  {
    title: 'Руфус',
    category: 'pets',
    description: 'Кіт дефолтний, не винятковий',
    startingPrice: 2.23,
    currentPrice: 2.35,
    imageUrl: 'logo.jpg',
    status: 'active',
  },
  {
    title: 'Щур-помийний',
    category: 'pets',
    description: 'Щур, неймовірно розумний, знає багато, майже не хворий',
    startingPrice: 5.99,
    currentPrice: 6.5,
    imageUrl: 'logo.jpg',
    status: 'active',
  },
  {
    title: 'Гоблін',
    category: 'pets',
    description: 'Гоблін звичайний, дуже скритний і ставиться до всіх з підозрою',
    startingPrice: 10.99,
    currentPrice: 11.5,
    imageUrl: 'logo.jpg',
    status: 'active',
  },
  {
    title: 'Майже непрацююча зарядка Dell Latitude E5470',
    category: 'tech',
    description: 'Ремонт дорожчий за нову зарядку, але індикатор ще світиться',
    startingPrice: 15,
    currentPrice: 30,
    imageUrl: 'logo.jpg',
    status: 'active',
  },
  {
    title: 'Табуретка',
    category: 'household',
    description: 'Не зручна і не практична, тримається на чесному слові',
    startingPrice: 10,
    currentPrice: 10,
    imageUrl: 'logo.jpg',
    status: 'active',
  },
  {
    title: '1 чіпс',
    category: 'other',
    description: 'Один чіпс, виробник невідомий, форма майже ідеальна',
    startingPrice: 8,
    currentPrice: 15,
    imageUrl: 'logo.jpg',
    status: 'closed',
  },
  {
    title: 'Механічна клавіатура без пробілу',
    category: 'tech',
    description: 'Сині свічі, гучна на весь підїзд, пробіл загубився',
    startingPrice: 250,
    currentPrice: 310,
    imageUrl: 'logo.jpg',
    status: 'active',
  },
  {
    title: 'Старий паяльник 40Вт',
    category: 'tech',
    description: 'Гріється довго, але досі працює без збоїв',
    startingPrice: 80,
    currentPrice: 95,
    imageUrl: 'logo.jpg',
    status: 'active',
  },
  {
    title: 'Чайник зі свистком',
    category: 'household',
    description: 'Свистить так, що чути сусідам на 3 поверхи вниз',
    startingPrice: 120,
    currentPrice: 145,
    imageUrl: 'logo.jpg',
    status: 'active',
  },
  {
    title: 'Хом’як на ім’я Борис',
    category: 'pets',
    description: 'Крутить колесо виключно після 2 ночі',
    startingPrice: 40,
    currentPrice: 55,
    imageUrl: 'logo.jpg',
    status: 'active',
  },
  {
    title: 'Набір кабелів невідомого призначення',
    category: 'tech',
    description: 'Коробка з 18 кабелів від техніки 2005–2018 років',
    startingPrice: 50,
    currentPrice: 50,
    imageUrl: 'logo.jpg',
    status: 'closed',
  },
  {
    title: 'Настільна лампа з прищіпкою',
    category: 'household',
    description: 'Світить теплим світлом, прищіпка тримає міцно',
    startingPrice: 160,
    currentPrice: 190,
    imageUrl: 'logo.jpg',
    status: 'active',
  },
  {
    title: 'Колекція кришечок',
    category: 'other',
    description: 'Понад 70 штук різних брендів, готові до постапокаліпсису',
    startingPrice: 35,
    currentPrice: 48,
    imageUrl: 'logo.jpg',
    status: 'active',
  },
  {
    title: 'Роутер TP-Link на 1 антену',
    category: 'tech',
    description: 'Пробиває максимум одну гіпсокартонну стіну',
    startingPrice: 90,
    currentPrice: 110,
    imageUrl: 'logo.jpg',
    status: 'closed',
  },
  {
    title: 'Вазон з кактусом',
    category: 'household',
    description: 'Вижив без поливу 4 місяці, майже незнищенний',
    startingPrice: 65,
    currentPrice: 75,
    imageUrl: 'logo.jpg',
    status: 'active',
  },
] as const;

async function seed(): Promise<void> {
 const shouldReset = process.argv.includes('--reset');
 const client = await pool.connect();
 
 try {
    await client.query('BEGIN');

    if (shouldReset) {
        await client.query('TRUNCATE TABLE bids, lots RESTART IDENTITE CASCADE');
    
    } else {
        const existing = await client.query<{ count: number}>(
            'SELECT COUNT(*)::int AS count FROM lots'
        );
        if ((existing.rows[0]?.count ?? 0) > 0) {
            console.log('Database already has lots. Use --reset to reseed.');
            await client.query('ROLLBACK');
            return;
        }
    }

    const insertedIds: number[] = [];

    for (const lot of SEED_LOTS) {
            const res = await client.query<{ id: number}>(
            `INSERT INTO lots (title, description, category, status, image_url, starting_price, current_price)
            VALUES ($1, $2, $3, $4, $5, $6, $7)
            RETURNING id`,
            [
            lot.title,
            lot.description,
            lot.category,
            lot.status,
            lot.imageUrl,
            lot.startingPrice,
            lot.currentPrice,
            ]  
        );
        const id = res.rows[0]?.id;
        if (id !== undefined) {
            insertedIds.push(id);
        }
    }
    if (insertedIds[0] && insertedIds[3] && insertedIds[6]) {
      await client.query(
        `INSERT INTO bids (lot_id, bidder_name, amount)
         VALUES ($1, $2, $3), ($4, $5, $6), ($7, $8, $9), ($10, $11, $12)`,
        [
          insertedIds[0], 'Олег', 2.35,
          insertedIds[3], 'Марія', 22.0,
          insertedIds[3], 'Іван', 30.0,
          insertedIds[6], 'Дмитро', 310.0,
        ]
      );
    }
    
    await client.query('COMMIT');
    console.log(`Seeded ${insertedIds.length} lots and 4 initial bids.`);
 }  catch (err) {
    await client.query('ROLLBACK');
    throw err;
 }  finally {
    client.release();
 }
}

seed()
  .then(async () => {
    await pool.end();
  })
  .catch(async (err) => {
    console.error('Seed failed:', err);
    await pool.end();
    process.exit(1);
  });