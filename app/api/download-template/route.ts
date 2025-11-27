import { NextResponse } from 'next/server';

export async function GET() {
    const csvContent = `content,reading,romaji,title
桜,さくら,sakura,
猫,ねこ,neko,
犬,いぬ,inu,
今日はいい天気ですね,きょうはいいてんきですね,kyouhaiitenkindesune,
お元気ですか,おげんきですか,ogenkidesuka,
春になると桜が咲きます,はるになるとさくらがさきます,haruninarutosakuragasakimasu,Spring Cherry Blossoms`;

    return new NextResponse(csvContent, {
        headers: {
            'Content-Type': 'text/csv',
            'Content-Disposition': 'attachment; filename="practice-content-template.csv"',
        },
    });
}
