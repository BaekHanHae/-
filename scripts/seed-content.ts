import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
    // Create admin user
    const hashedPassword = await bcrypt.hash('password123', 10);

    const user = await prisma.user.create({
        data: {
            email: 'admin@example.com',
            name: 'Admin User',
            password: hashedPassword,
        }
    });

    console.log('✅ Admin user created:');
    console.log(`   Email: ${user.email}`);
    console.log(`   Name: ${user.name}`);
    console.log(`   Password: password123`);

    // Add sample practice content
    console.log('\n📚 Adding sample content...');

    // Add sample words
    const words = [
        { content: 'こんにちは', reading: 'こんにちは', romaji: 'konnichiwa' },
        { content: 'ありがとう', reading: 'ありがとう', romaji: 'arigatou' },
        { content: '猫', reading: 'ねこ', romaji: 'neko' },
        { content: '犬', reading: 'いぬ', romaji: 'inu' },
        { content: '桜', reading: 'さくら', romaji: 'sakura' },
    ];

    for (const word of words) {
        await prisma.practiceContent.create({
            data: {
                userId: user.id,
                type: 'WORD',
                ...word
            }
        });
    }

    // Add sample sentences
    const sentences = [
        {
            content: '今日はいい天気ですね',
            reading: 'きょうはいいてんきですね',
            romaji: 'kyouhaiitenkindesune'
        },
        {
            content: 'お元気ですか',
            reading: 'おげんきですか',
            romaji: 'ogenkidesuka'
        },
        {
            content: '日本語を勉強しています',
            reading: 'にほんごをべんきょうしています',
            romaji: 'nihongowobennkyoushiteimasu'
        },
    ];

    for (const sentence of sentences) {
        await prisma.practiceContent.create({
            data: {
                userId: user.id,
                type: 'SENTENCE',
                ...sentence
            }
        });
    }

    // Add a sample article
    await prisma.practiceContent.create({
        data: {
            userId: user.id,
            type: 'ARTICLE',
            title: '春の桜',
            content: '春になると、日本中で桜が咲きます。桜の花はとても美しいです。',
            reading: 'はるになると、にほんじゅうでさくらがさきます。さくらのはなはとてもうつくしいです。',
            romaji: 'haruninaruto,nihonjuudesakuragasakimasu.sakuranohanahatotemoutsukushiidesu.'
        }
    });

    console.log(`✅ Sample content added:`);
    console.log(`   - ${words.length} words`);
    console.log(`   - ${sentences.length} sentences`);
    console.log(`   - 1 article`);
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
