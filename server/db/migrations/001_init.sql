CREATE TABLE IF NOT EXISTS lots (
    id SERIAL PRIMARY KEY,
    title VARCHAR(120) NOT NULL CHECK (char_length(trim(title)) >= 2),
    description TEXT NOT NULL CHECK (char_length(trim(title)) >= 5),
    category VARCHAR(20) NOT NULL CHECK (category IN('pets', 'tech', 'household', 'other')),
    status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (STATUS IN ('active', 'closed')),
    image_url TEXT NOT NULL CHECK (char_length(trim(image_url)) >= 1),
    starting_price NUMERIC(10,2) NOT NULL CHECK (starting_price > 0),
    current_price NUMERIC(10,2) NOT NULL CHECK (current_price >= starting_price),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS bids (
    id SERIAL PRIMARY KEY,
    lot_id INTEGER NOT NULL REFERENCES lots(id) ON DELETE CASCADE,
    bidder_name VARCHAR(80) NOT NULL CHECK (char_length(trim(bidder_name)) >= 2),
    amount NUMERIC(10,2) NOT NULL CHECK (amount > 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);