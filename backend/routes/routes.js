const express = require('express');
const router = express.Router();
const { getRouteAlternatives } = require('../utils/routing');

// In-memory storage for active journeys
const activeJourneys = new Map();

/**
 * POST /api/routes/plan
 * Get route alternatives between source and destination
 */
router.post('/plan', async (req, res) => {
    try {
        const { src, dest, prefer = 'fastest' } = req.body;

        // Validate input
        if (!src || !src.lat || !src.lon || !dest || !dest.lat || !dest.lon) {
            return res.status(400).json({
                error: 'Invalid input. Required: src: {lat, lon}, dest: {lat, lon}'
            });
        }

        console.log(`📍 Planning route: (${src.lat}, ${src.lon}) → (${dest.lat}, ${dest.lon})`);

        // Get active vehicles from app (set by vehicle updates)
        const activeVehicles = req.app.get('activeVehicles') || [];

        // Get route alternatives with ML congestion
        const result = await getRouteAlternatives(src, dest, {
            prefer,
            activeVehicles
        });

        res.json({
            success: true,
            routes: result.routes,
            source: result.source,
            timestamp: result.timestamp,
            count: result.routes.length
        });

    } catch (error) {
        console.error('Route planning error:', error);
        res.status(500).json({
            error: error.message || 'Failed to plan route'
        });
    }
});

/**
 * POST /api/routes/start
 * Start a journey tracking session
 */
router.post('/start', (req, res) => {
    try {
        const { routeId, userId = 'anonymous' } = req.body;

        if (!routeId) {
            return res.status(400).json({ error: 'routeId is required' });
        }

        // Create journey session
        const journeyId = `journey-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

        const journey = {
            journeyId,
            routeId,
            userId,
            startTime: Date.now(),
            currentPosition: null,
            progress: 0,
            eta: null,
            status: 'active'
        };

        activeJourneys.set(journeyId, journey);

        console.log(`🚗 Journey started: ${journeyId} for route ${routeId}`);

        res.json({
            success: true,
            journeyId,
            journey
        });

    } catch (error) {
        console.error('Journey start error:', error);
        res.status(500).json({
            error: error.message || 'Failed to start journey'
        });
    }
});

/**
 * POST /api/routes/update
 * Update journey progress
 */
router.post('/update', (req, res) => {
    try {
        const { journeyId, position, progress } = req.body;

        if (!journeyId) {
            return res.status(400).json({ error: 'journeyId is required' });
        }

        const journey = activeJourneys.get(journeyId);

        if (!journey) {
            return res.status(404).json({ error: 'Journey not found' });
        }

        // Update journey
        journey.currentPosition = position;
        journey.progress = progress || journey.progress;
        journey.lastUpdate = Date.now();

        activeJourneys.set(journeyId, journey);

        // Broadcast update via Socket.IO
        const io = req.app.get('io');
        io.to(`journey-${journeyId}`).emit('journey:update', {
            journeyId,
            position,
            progress,
            timestamp: Date.now()
        });

        res.json({
            success: true,
            journey
        });

    } catch (error) {
        console.error('Journey update error:', error);
        res.status(500).json({
            error: error.message || 'Failed to update journey'
        });
    }
});

/**
 * POST /api/routes/end
 * End a journey
 */
router.post('/end', (req, res) => {
    try {
        const { journeyId } = req.body;

        if (!journeyId) {
            return res.status(400).json({ error: 'journeyId is required' });
        }

        const journey = activeJourneys.get(journeyId);

        if (!journey) {
            return res.status(404).json({ error: 'Journey not found' });
        }

        // Mark as completed
        journey.status = 'completed';
        journey.endTime = Date.now();
        journey.totalDuration = journey.endTime - journey.startTime;

        // Broadcast completion
        const io = req.app.get('io');
        io.to(`journey-${journeyId}`).emit('journey:complete', {
            journeyId,
            totalDuration: journey.totalDuration,
            timestamp: Date.now()
        });

        // Remove from active journeys
        activeJourneys.delete(journeyId);

        console.log(`✅ Journey completed: ${journeyId}`);

        res.json({
            success: true,
            journey
        });

    } catch (error) {
        console.error('Journey end error:', error);
        res.status(500).json({
            error: error.message || 'Failed to end journey'
        });
    }
});

/**
 * GET /api/routes/active
 * Get all active journeys
 */
router.get('/active', (req, res) => {
    const journeys = Array.from(activeJourneys.values());
    res.json({
        success: true,
        count: journeys.length,
        journeys
    });
});

module.exports = router;
