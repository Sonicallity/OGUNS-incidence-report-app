const express = require('express');
const router = express.Router();
const { Incidence, Query } = require('../models');

// Add query to incidence
router.post('/:incidenceId/add', async (req, res) => {
  try {
    const { description } = req.body;
    const { incidenceId } = req.params;

    const incidence = await Incidence.findByPk(incidenceId);
    if (!incidence) {
      return res.status(404).json({ error: 'Incidence not found' });
    }

    const query = await Query.create({
      incidenceId,
      description,
      status: 'open'
    });

    res.redirect(`/incidences/${incidenceId}`);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error adding query' });
  }
});

// Update query status
router.post('/:id/status', async (req, res) => {
  try {
    const { status, notes } = req.body;
    const query = await Query.findByPk(req.params.id, { include: ['Incidence'] });

    if (!query) {
      return res.status(404).json({ error: 'Query not found' });
    }

    query.status = status;
    if (notes) query.notes = notes;
    if (status === 'resolved' || status === 'closed') {
      query.treatmentDate = new Date();
    }

    await query.save();

    // Auto-eliminate if resolved
    if (status === 'resolved') {
      query.isAutoEliminated = true;
      await query.save();
    }

    res.redirect(`/incidences/${query.incidenceId}`);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error updating query status' });
  }
});

// Delete query
router.post('/:id/delete', async (req, res) => {
  try {
    const query = await Query.findByPk(req.params.id);

    if (!query) {
      return res.status(404).json({ error: 'Query not found' });
    }

    const incidenceId = query.incidenceId;
    await query.destroy();

    res.redirect(`/incidences/${incidenceId}`);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error deleting query' });
  }
});

// Auto-eliminate all treated queries
router.post('/auto-eliminate/all', async (req, res) => {
  try {
    const result = await Query.update(
      { isAutoEliminated: true, status: 'closed' },
      { where: { status: 'resolved', isAutoEliminated: false } }
    );

    res.json({ message: `${result[0]} queries auto-eliminated`, count: result[0] });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error auto-eliminating queries' });
  }
});

module.exports = router;
