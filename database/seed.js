const pool = require('../config/database');
const bcrypt = require('bcryptjs');

async function seedDatabase() {
    try {
        console.log('Starting database seeding...');

        // Clear existing data
        await pool.query('DELETE FROM blogs');
        await pool.query('DELETE FROM users');

        // Insert sample users
        const hashedPassword1 = await bcrypt.hash('password123', 10);
        const hashedPassword2 = await bcrypt.hash('mypassword', 10);
        const hashedPassword3 = await bcrypt.hash('secret123', 10);

        const users = [
            ['john_doe', hashedPassword1, 'John Doe'],
            ['jane_smith', hashedPassword2, 'Jane Smith'],
            ['bob_wilson', hashedPassword3, 'Bob Wilson']
        ];

        for (const user of users) {
            await pool.query(
                'INSERT INTO users (user_id, password, name) VALUES ($1, $2, $3)',
                user
            );
        }

        console.log('Sample users inserted');

        // Insert sample blog posts
        const blogs = [
            ['John Doe', 'john_doe', 'Welcome to My Blog', 'This is my first blog post! I\'m excited to share my thoughts and experiences with you all. Blogging is a great way to express creativity and connect with like-minded people.'],
            ['John Doe', 'john_doe', 'Learning Node.js', 'Node.js has been an amazing journey so far. The asynchronous nature of JavaScript makes it perfect for building scalable web applications. I\'m particularly excited about working with Express.js and PostgreSQL.'],
            ['Jane Smith', 'jane_smith', 'My Travel Adventures', 'Last month I visited three different countries and had the most incredible experiences. From the bustling streets of Tokyo to the serene beaches of Bali, each destination offered something unique and memorable.'],
            ['Jane Smith', 'jane_smith', 'Cooking Tips for Beginners', 'Cooking doesn\'t have to be complicated! Start with simple recipes and gradually build your skills. The key is to use fresh ingredients and not be afraid to experiment. Here are my top 5 tips for beginner cooks.'],
            ['Bob Wilson', 'bob_wilson', 'The Future of Technology', 'Technology is evolving at an unprecedented rate. From artificial intelligence to quantum computing, we\'re witnessing innovations that will shape the future of humanity. It\'s both exciting and challenging to keep up with these changes.'],
            ['Bob Wilson', 'bob_wilson', 'Sustainable Living', 'Living sustainably is not just a trend, it\'s a necessity. Small changes in our daily habits can have a significant impact on the environment. From reducing plastic use to conserving energy, every action counts.'],
            ['John Doe', 'john_doe', 'Web Development Best Practices', 'After years of web development, I\'ve learned that following best practices is crucial for building maintainable and scalable applications. Code organization, testing, and documentation are just as important as functionality.'],
            ['Jane Smith', 'jane_smith', 'Mental Health Awareness', 'Taking care of our mental health is just as important as physical health. It\'s okay to ask for help and prioritize self-care. Let\'s break the stigma around mental health and support each other.'],
            ['Bob Wilson', 'bob_wilson', 'Remote Work Tips', 'Working remotely has become the new normal for many of us. While it offers flexibility, it also comes with unique challenges. Here are some strategies that have helped me stay productive and maintain work-life balance.'],
            ['John Doe', 'john_doe', 'Database Design Principles', 'Good database design is the foundation of any robust application. Understanding normalization, indexing, and relationships between tables is essential for creating efficient and maintainable databases.']
        ];

        for (const blog of blogs) {
            await pool.query(
                'INSERT INTO blogs (creator_name, creator_user_id, title, body) VALUES ($1, $2, $3, $4)',
                blog
            );
        }

        console.log('Sample blog posts inserted');
        console.log('Database seeding completed successfully!');
        console.log('\nSample login credentials:');
        console.log('User 1: john_doe / password123');
        console.log('User 2: jane_smith / mypassword');
        console.log('User 3: bob_wilson / secret123');

    } catch (error) {
        console.error('Error seeding database:', error);
    } finally {
        await pool.end();
    }
}

// Run the seeding function
seedDatabase();
