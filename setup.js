const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');

// Database configuration
const pool = new Pool({
    user: 'postgres',
    host: 'localhost',
    database: 'postgres', // Connect to default postgres database first
    password: 'password', // Change this to your PostgreSQL password
    port: 5432,
});

async function setupDatabase() {
    try {
        console.log('🚀 Starting database setup...\n');

        // Step 1: Create the BlogDB database
        console.log('📝 Creating BlogDB database...');
        await pool.query('CREATE DATABASE "BlogDB"');
        console.log('✅ BlogDB database created successfully!\n');

        // Step 2: Connect to BlogDB and create tables
        console.log('📝 Creating tables in BlogDB...');
        const blogPool = new Pool({
            user: 'postgres',
            host: 'localhost',
            database: 'BlogDB',
            password: 'password',
            port: 5432,
        });

        // Read and execute schema
        const schemaPath = path.join(__dirname, 'database', 'schema.sql');
        const schema = fs.readFileSync(schemaPath, 'utf8');
        
        // Split schema into individual statements and execute them
        const statements = schema.split(';').filter(stmt => stmt.trim());
        for (const statement of statements) {
            if (statement.trim()) {
                await blogPool.query(statement);
            }
        }
        
        console.log('✅ Tables created successfully!\n');

        // Step 3: Seed the database
        console.log('📝 Seeding database with sample data...');
        const { exec } = require('child_process');
        
        exec('node database/seed.js', (error, stdout, stderr) => {
            if (error) {
                console.error('❌ Error seeding database:', error);
                return;
            }
            if (stderr) {
                console.error('❌ Seeding stderr:', stderr);
                return;
            }
            console.log('✅ Database seeded successfully!');
            console.log('\n🎉 Setup completed successfully!');
            console.log('\n📋 Next steps:');
            console.log('1. Update the password in config/database.js if needed');
            console.log('2. Run: npm start');
            console.log('3. Open: http://localhost:3000');
            console.log('\n🔑 Sample login credentials:');
            console.log('• john_doe / password123');
            console.log('• jane_smith / mypassword');
            console.log('• bob_wilson / secret123');
        });

        await blogPool.end();

    } catch (error) {
        if (error.code === '42P04') {
            console.log('⚠️  BlogDB database already exists. Skipping database creation.');
            console.log('📝 Proceeding with table creation and seeding...\n');
            
            // Continue with table creation and seeding
            const blogPool = new Pool({
                user: 'postgres',
                host: 'localhost',
                database: 'BlogDB',
                password: 'password',
                port: 5432,
            });

            try {
                const schemaPath = path.join(__dirname, 'database', 'schema.sql');
                const schema = fs.readFileSync(schemaPath, 'utf8');
                
                const statements = schema.split(';').filter(stmt => stmt.trim());
                for (const statement of statements) {
                    if (statement.trim()) {
                        await blogPool.query(statement);
                    }
                }
                
                console.log('✅ Tables created/verified successfully!\n');

                // Seed the database
                const { exec } = require('child_process');
                
                exec('node database/seed.js', (error, stdout, stderr) => {
                    if (error) {
                        console.error('❌ Error seeding database:', error);
                        return;
                    }
                    if (stderr) {
                        console.error('❌ Seeding stderr:', stderr);
                        return;
                    }
                    console.log('✅ Database seeded successfully!');
                    console.log('\n🎉 Setup completed successfully!');
                    console.log('\n📋 Next steps:');
                    console.log('1. Update the password in config/database.js if needed');
                    console.log('2. Run: npm start');
                    console.log('3. Open: http://localhost:3000');
                });

                await blogPool.end();
            } catch (err) {
                console.error('❌ Error during setup:', err.message);
            }
        } else {
            console.error('❌ Setup failed:', error.message);
            console.log('\n🔧 Troubleshooting:');
            console.log('1. Make sure PostgreSQL is running');
            console.log('2. Check your PostgreSQL password in the script');
            console.log('3. Ensure you have permission to create databases');
        }
    } finally {
        await pool.end();
    }
}

// Run setup
setupDatabase();
