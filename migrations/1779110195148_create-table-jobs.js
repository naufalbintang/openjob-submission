/**
 * @param {import('node-pg-migrate').MigrationBuilder} pgm
 */
exports.up = (pgm) => {
  pgm.createTable('jobs', {
    id: { type: 'varchar(50)', primaryKey: true },
    title: { type: 'varchar(255)', notNull: true },
    description: { type: 'text' },
    job_type: { type: 'varchar(50)' },
    experience_level: { type: 'varchar(50)' },
    location_type: { type: 'varchar(50)' },
    location_city: { type: 'varchar(255)' },
    salary_min: { type: 'numeric(15,2)' },
    salary_max: { type: 'numeric(15,2)' },
    is_salary_visible: { type: 'boolean', default: false },
    status: { type: 'varchar(50)', default: "'open'" },
    company_id: {
      type: 'varchar(50)',
      references: '"companies"',
      onDelete: 'CASCADE',
    },
    category_id: {
      type: 'varchar(50)',
      references: '"categories"',
      onDelete: 'SET NULL',
    },
    created_at: { type: 'timestamp', default: pgm.func('CURRENT_TIMESTAMP') },
    updated_at: { type: 'timestamp', default: pgm.func('CURRENT_TIMESTAMP') },
  });
};

/**
 * @param {import('node-pg-migrate').MigrationBuilder} pgm
 */
exports.down = (pgm) => {
  pgm.dropTable('jobs');
};
