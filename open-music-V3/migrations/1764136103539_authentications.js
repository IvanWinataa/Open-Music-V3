module.exports = {
up: (pgm) => {
    pgm.createTable('authentications', {
    token: { type: 'TEXT', notNull: true },
    });
},
down: (pgm) => {
    pgm.dropTable('authentications');
    },
};
