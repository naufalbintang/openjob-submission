/**
 * @param {import('node-pg-migrate').MigrationBuilder} pgm
 */
exports.up = (pgm) => {
  pgm.createTable('applications', {
    id: { type: 'varchar(50)', primaryKey: true },
    user_id: {
      type: 'varchar(50)',
      references: '"users"',
      onDelete: 'CASCADE',
    },
    job_id: {
      type: 'varchar(50)',
      references: '"jobs"',
      onDelete: 'CASCADE',
    },
    cover_letter: { type: 'text' },
    status: { type: 'varchar(20)', default: "'pending'", notNull: true },
    created_at: { type: 'timestamp', default: pgm.func('CURRENT_TIMESTAMP') },
    updated_at: { type: 'timestamp', default: pgm.func('CURRENT_TIMESTAMP') },
  });
};

/**
 * @param {import('node-pg-migrate').MigrationBuilder} pgm
 */
exports.down = (pgm) => {
  pgm.dropTable('applications');
};
