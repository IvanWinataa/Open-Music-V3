module.exports = {
up: (pgm) => {
    pgm.createTable('albums', {
    id: {
        type: 'VARCHAR(50)',
        primaryKey: true,
    },
    name: {
        type: 'TEXT',
        notNull: true,
    },
    year: {
        type: 'INT',
        notNull: true,
    },
    created_at: {
        type: 'TIMESTAMP',
        notNull: true,
        default: pgm.func('NOW()'),
    },
    updated_at: {
        type: 'TIMESTAMP',
        notNull: true,
        default: pgm.func('NOW()'),
    },
    });
},

down: (pgm) => {
    pgm.dropTable('albums');
    },
};
