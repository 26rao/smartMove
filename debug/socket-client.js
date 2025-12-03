/**
 * SmartMove Socket.IO Test Client
 * 
 * Connects to SmartMove backend Socket.IO server
 * Joins city rooms and logs all events
 * Allows manual city switching from terminal
 * 
 * Usage: node socket-client.js
 */

const io = require('socket.io-client');
const readline = require('readline');

// ============================================
// CONFIGURATION (Change if needed)
// ============================================
const SOCKET_URL = 'http://localhost:5000';

// ============================================
// CITY LIST
// ============================================
const CITIES = ['bangalore', 'mumbai', 'delhi', 'hyderabad', 'chennai', 'pune', 'kolkata', 'ahmedabad'];

// ============================================
// STATE
// ============================================
let socket = null;
let currentCity = 'bangalore';
let eventCounts = {};

// ============================================
// SOCKET CONNECTION
// ============================================

function connectSocket() {
    console.log(`🔌 Connecting to ${SOCKET_URL}...\n`);

    socket = io(SOCKET_URL, {
        transports: ['websocket'],
        reconnection: true,
        reconnectionDelay: 1000,
        reconnectionAttempts: 5
    });

    // Connection events
    socket.on('connect', () => {
        console.log('✅ Connected to Socket.IO server');
        console.log(`   Socket ID: ${socket.id}\n`);
        joinCity(currentCity);
    });

    socket.on('disconnect', (reason) => {
        console.log(`❌ Disconnected: ${reason}\n`);
    });

    socket.on('connect_error', (error) => {
        console.error(`⚠️  Connection error: ${error.message}\n`);
    });

    socket.on('reconnect', (attemptNumber) => {
        console.log(`🔄 Reconnected after ${attemptNumber} attempts\n`);
        joinCity(currentCity);
    });

    // Traffic events
    socket.on('traffic:update', (data) => {
        incrementEventCount('traffic:update');
        console.log(`📊 [traffic:update] City: ${data.city || 'unknown'}, Vehicles: ${data.activeVehicles?.length || 0}, Congestion: ${data.congestionScore || 0}%`);
    });

    socket.on('vehicle:update', (data) => {
        incrementEventCount('vehicle:update');
        console.log(`🚗 [vehicle:update] ${data.vehicleId} - ${data.city} - Speed: ${data.speed} km/h`);
    });

    // City events
    socket.on('city:changed', (data) => {
        incrementEventCount('city:changed');
        console.log(`🏙️  [city:changed] New city: ${data.city} - ${data.name}, ${data.state}`);
    });

    // Journey events
    socket.on('journey:update', (data) => {
        incrementEventCount('journey:update');
        console.log(`🛣️  [journey:update] Journey: ${data.journeyId}, Progress: ${data.progress}%`);
    });

    socket.on('journey:complete', (data) => {
        incrementEventCount('journey:complete');
        console.log(`✅ [journey:complete] Journey: ${data.journeyId}`);
    });

    // Generic event listener
    socket.onAny((eventName, ...args) => {
        if (!eventName.startsWith('traffic:') &&
            !eventName.startsWith('vehicle:') &&
            !eventName.startsWith('city:') &&
            !eventName.startsWith('journey:')) {
            console.log(`📡 [${eventName}]`, args);
        }
    });
}

// ============================================
// CITY MANAGEMENT
// ============================================

function joinCity(cityId) {
    if (!socket || !socket.connected) {
        console.log('⚠️  Socket not connected. Cannot join city.');
        return;
    }

    console.log(`\n🏙️  Joining city: ${cityId.toUpperCase()}`);
    socket.emit('city:join', cityId);
    currentCity = cityId;
    console.log(`✓ Joined ${cityId} room\n`);
}

function leaveCity(cityId) {
    if (!socket || !socket.connected) {
        console.log('⚠️  Socket not connected. Cannot leave city.');
        return;
    }

    console.log(`\n👋 Leaving city: ${cityId.toUpperCase()}`);
    socket.emit('city:leave', cityId);
    console.log(`✓ Left ${cityId} room\n`);
}

function switchCity(newCityId) {
    if (!CITIES.includes(newCityId)) {
        console.log(`⚠️  Invalid city: ${newCityId}`);
        console.log(`   Available cities: ${CITIES.join(', ')}\n`);
        return;
    }

    leaveCity(currentCity);
    joinCity(newCityId);
}

// ============================================
// STATISTICS
// ============================================

function incrementEventCount(eventName) {
    eventCounts[eventName] = (eventCounts[eventName] || 0) + 1;
}

function showStats() {
    console.log('\n📊 Event Statistics:');
    console.log('─'.repeat(50));

    if (Object.keys(eventCounts).length === 0) {
        console.log('   No events received yet');
    } else {
        Object.entries(eventCounts)
            .sort((a, b) => b[1] - a[1])
            .forEach(([event, count]) => {
                console.log(`   ${event.padEnd(30)} ${count}`);
            });
    }

    console.log('─'.repeat(50) + '\n');
}

// ============================================
// INTERACTIVE TERMINAL
// ============================================

function setupTerminal() {
    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout,
        prompt: 'smartmove> '
    });

    console.log('\n📝 Interactive Commands:');
    console.log('   switch <city>  - Switch to a different city');
    console.log('   stats          - Show event statistics');
    console.log('   cities         - List available cities');
    console.log('   current        - Show current city');
    console.log('   clear          - Clear event counts');
    console.log('   help           - Show this help');
    console.log('   exit           - Exit the client\n');

    rl.prompt();

    rl.on('line', (line) => {
        const [command, ...args] = line.trim().split(' ');

        switch (command) {
            case 'switch':
                if (args[0]) {
                    switchCity(args[0].toLowerCase());
                } else {
                    console.log('Usage: switch <city>\n');
                }
                break;

            case 'stats':
                showStats();
                break;

            case 'cities':
                console.log('\n🏙️  Available Cities:');
                CITIES.forEach(city => {
                    const marker = city === currentCity ? '→' : ' ';
                    console.log(`   ${marker} ${city}`);
                });
                console.log();
                break;

            case 'current':
                console.log(`\n📍 Current city: ${currentCity.toUpperCase()}\n`);
                break;

            case 'clear':
                eventCounts = {};
                console.log('\n✓ Event counts cleared\n');
                break;

            case 'help':
                console.log('\n📝 Available Commands:');
                console.log('   switch <city>  - Switch to a different city');
                console.log('   stats          - Show event statistics');
                console.log('   cities         - List available cities');
                console.log('   current        - Show current city');
                console.log('   clear          - Clear event counts');
                console.log('   help           - Show this help');
                console.log('   exit           - Exit the client\n');
                break;

            case 'exit':
                console.log('\n👋 Goodbye!\n');
                process.exit(0);
                break;

            default:
                if (command) {
                    console.log(`⚠️  Unknown command: ${command}`);
                    console.log('   Type "help" for available commands\n');
                }
                break;
        }

        rl.prompt();
    });

    rl.on('close', () => {
        console.log('\n👋 Goodbye!\n');
        process.exit(0);
    });
}

// ============================================
// START
// ============================================

console.log('🚀 SmartMove Socket.IO Test Client\n');
console.log(`Connecting to: ${SOCKET_URL}`);
console.log(`Initial city: ${currentCity}\n`);

connectSocket();
setupTerminal();

// Handle graceful shutdown
process.on('SIGINT', () => {
    console.log('\n\n👋 Shutting down...');
    if (socket) {
        socket.disconnect();
    }
    process.exit(0);
});
