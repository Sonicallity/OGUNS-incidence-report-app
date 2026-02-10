const express = require('express');
const router = express.Router();
const { Incidence, Query } = require('../models');

// Dashboard - view all incidences
router.get('/', async (req, res) => {
  try {
    const incidences = await Incidence.findAll({
      include: [{ model: Query }],
      order: [['createdAt', 'DESC']]
    });

    const stats = {
      total: incidences.length,
      pending: incidences.filter(i => i.status === 'pending').length,
      inProgress: incidences.filter(i => i.status === 'in-progress').length,
      closed: incidences.filter(i => i.status === 'closed').length
    };

    res.render('dashboard', { incidences, stats });
  } catch (error) {
    console.error(error);
    res.status(500).render('error', { message: 'Error loading dashboard' });
  }
});

// Create new incidence form
router.get('/new', (req, res) => {
  res.render('new-incidence');
});

// Store new incidence
router.post('/create', async (req, res) => {
  try {
    const { hazardObservation, location, reportDate, reportTime, severity, reportedBy } = req.body;

    const incidence = await Incidence.create({
      hazardObservation,
      location,
      reportDate,
      reportTime,
      severity,
      reportedBy,
      status: 'pending'
    });

    res.redirect(`/incidences/${incidence.id}`);
  } catch (error) {
    console.error(error);
    res.status(500).render('error', { message: 'Error creating incidence' });
  }
});

// View specific incidence
router.get('/:id', async (req, res) => {
  try {
    const incidence = await Incidence.findByPk(req.params.id, {
      include: [{ model: Query }]
    });

    if (!incidence) {
      return res.status(404).render('error', { message: 'Incidence not found' });
    }

    res.render('view-incidence', { incidence });
  } catch (error) {
    console.error(error);
    res.status(500).render('error', { message: 'Error loading incidence' });
  }
});

// Edit incidence status
router.post('/:id/update-status', async (req, res) => {
  try {
    const { status } = req.body;
    const incidence = await Incidence.findByPk(req.params.id);

    if (!incidence) {
      return res.status(404).json({ error: 'Incidence not found' });
    }

    incidence.status = status;
    await incidence.save();

    // Auto-eliminate queries if incidence is closed
    if (status === 'closed') {
      await Query.update(
        { status: 'closed', isAutoEliminated: true },
        { where: { incidenceId: incidence.id, status: 'resolved' } }
      );
    }

    res.redirect(`/incidences/${incidence.id}`);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error updating status' });
  }
});

// Delete incidence
router.post('/:id/delete', async (req, res) => {
  try {
    const incidence = await Incidence.findByPk(req.params.id);

    if (!incidence) {
      return res.status(404).json({ error: 'Incidence not found' });
    }

    await incidence.destroy();
    res.redirect('/');
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error deleting incidence' });
  }
});

module.exports = router;
