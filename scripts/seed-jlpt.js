const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const jlptN5Words = [
    { content: "私", reading: "わたし", romaji: "watashi", level: "N5", category: "WORD" },
    { content: "猫", reading: "ねこ", romaji: "neko", level: "N5", category: "WORD" },
    { content: "犬", reading: "いぬ", romaji: "inu", level: "N5", category: "WORD" },
    { content: "本", reading: "ほん", romaji: "hon", level: "N5", category: "WORD" },
    { content: "水", reading: "みず", romaji: "mizu", level: "N5", category: "WORD" },
    { content: "食べる", reading: "たべる", romaji: "taberu", level: "N5", category: "WORD" },
    { content: "行く", reading: "いく", romaji: "iku", level: "N5", category: "WORD" },
    { content: "見る", reading: "みる", romaji: "miru", level: "N5", category: "WORD" },
    { content: "大きい", reading: "おおきい", romaji: "ookii", level: "N5", category: "WORD" },
    { content: "小さい", reading: "ちいさい", romaji: "chiisai", level: "N5", category: "WORD" },
];

async function main() {
    console.log('Start seeding JLPT N5 data...');

    for (const word of jlptN5Words) {
        await prisma.systemContent.create({
            data: word,
        });
    }

    console.log('Seeding finished.');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
