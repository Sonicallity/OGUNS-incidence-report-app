'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    const transaction = await queryInterface.sequelize.transaction();
    try {
      // Get all resolved queries that haven't been auto-eliminated
      const resolvedQueries = await queryInterface.sequelize.query(
        `SELECT * FROM "Queries" WHERE status = 'resolved' AND "isAutoEliminated" = false`,
        { transaction }
      );

      // Update them to auto-eliminated
      await queryInterface.sequelize.query(
        `UPDATE "Queries" SET status = 'closed', "isAutoEliminated" = true WHERE status = 'resolved' AND "isAutoEliminated" = false`,
        { transaction }
      );

      await transaction.commit();
      console.log('Auto-eliminated', resolvedQueries[0].length, 'resolved queries');
    } catch (err) {
      await transaction.rollback();
      console.error('Error auto-eliminating queries:', err);
    }
  }
};
