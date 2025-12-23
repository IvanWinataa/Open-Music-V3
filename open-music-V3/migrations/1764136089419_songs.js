module.exports = {
up: (pgm) => {
    pgm.createTable('songs', {
    id: {
        type: 'VARCHAR(50)',
        primaryKey: true,
    },
    title: { type: 'TEXT', notNull: true },
    year: { type: 'INT', notNull: true },
    performer: { type: 'TEXT', notNull: true },
    genre: { type: 'TEXT', notNull: true },
    duration: { type: 'INT' },
    album_id: {
        type: 'VARCHAR(50)',
        references: 'albums',
        onDelete: 'CASCADE',
    },
    created_at: {
        type: 'TIMESTAMP',
        notNull: true,
        default: pgm.func('now()'),
    },
    updated_at: {
        type: 'TIMESTAMP',
        notNull: true,
        default: pgm.func('now()'),
    },
    });
},
    down: (pgm) => {
    pgm.dropTable('songs');
    },
};
