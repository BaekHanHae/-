# 📥 대량 콘텐츠 추가 가이드

## 🎯 개요

일본어 타이핑 연습 서비스에 커스텀 콘텐츠를 대량으로 추가하는 방법을 안내합니다.

## 🚀 제공되는 방법

### 1. CSV 파일 업로드 ⭐ (추천)
가장 간단하고 보편적인 방법입니다.

#### 사용 방법
1. **템플릿 다운로드**
   - http://localhost:3000/dashboard/library/bulk-add
   - "Download Template" 버튼 클릭
   - `practice-content-template.csv` 파일 받기

2. **Excel/Google Sheets에서 편집**
   ```csv
   content,reading,romaji,title
   桜,さくら,sakura,
   猫,ねこ,neko,
   こんにちは,こんにちは,konnichiwa,
   ```

3. **CSV로 저장**
   - Excel: "다른 이름으로 저장" → CSV (쉼표로 분리)
   - Google Sheets: "파일" → "다운로드" → "CSV"

4. **업로드**
   - 콘텐츠 타입 선택 (단어/문장/기사)
   - CSV 파일 선택
   - "Upload CSV" 버튼 클릭

#### CSV 형식
```csv
content,reading,romaji,title
일본어내용,히라가나,로마자,제목(선택)
```

**필수:**
- `content`: 일본어 본문 (한자/히라가나/가타카나)

**선택:**
- `reading`: 읽는 법 (히라가나/가타카나)
- `romaji`: 로마자 표기
- `title`: 제목 (기사 타입에서 주로 사용)

### 2. Bulk Text Input
복사/붙여넣기로 빠르게 추가합니다.

#### 사용 방법
1. http://localhost:3000/dashboard/library/bulk-add
2. "Bulk Text Input" 섹션 사용
3. 텍스트 영역에 데이터 붙여넣기 (한 줄에 하나씩)
   ```
   桜,さくら,sakura
   猫,ねこ,neko
   こんにちは,こんにちは,konnichiwa
   ```
4. "Add Items" 버튼 클릭

## 📋 실전 예제

### 예제 1: JLPT 단어 목록 추가

1. **Google Sheets에서 준비**
   ```
   | content | reading   | romaji    |
   |---------|-----------|-----------|
   | 学校    | がっこう  | gakkou    |
   | 先生    | せんせい  | sensei    |
   | 勉強    | べんきょう| benkyou   |
   ```

2. **CSV로 다운로드**
   - 파일 → 다운로드 → CSV

3. **Bulk Add 페이지에서 업로드**
   - Type: "Words" 선택
   - File: CSV 선택
   - Upload

### 예제 2: 애니메이션 대사 추가

웹사이트에서 대사를 복사할 경우:

1. **웹사이트에서 복사**
   ```
   お腹が空いた
   今日はいい天気ですね
   ありがとうございます
   ```

2. **Excel에서 정리**
   ```csv
   content,reading,romaji
   お腹が空いた,おなかがすいた,onakagasuita
   今日はいい天気ですね,きょうはいいてんきですね,kyouhaiitenkindesune
   ありがとうございます,ありがとうございます,arigatougozaimasu
   ```

3. **CSV 업로드 또는 Bulk Text Input 사용**

### 예제 3: 뉴스 기사 추가

1. **준비**
   ```csv
   content,reading,romaji,title
   "春になると、日本中で桜が咲きます。桜の花はとても美しいです。","はるになると、にほんじゅうでさくらがさきます。さくらのはなはとてもうつくしいです。","haruninaruto,nihonjuudesakuragasakimasu.sakuranohanahatotemoutsukushiidesu.","Spring Cherry Blossoms"
   ```

2. **Type: "Articles" 선택 후 업로드**

## 🔧 고급 활용

### Google Sheets + Apps Script
대량의 데이터를 자동으로 정리하려면:

```javascript
function exportToCSV() {
  var sheet = SpreadsheetApp.getActiveSheet();
  var data = sheet.getDataRange().getValues();
  
  // CSV 형식으로 변환
  var csv = data.map(row => row.join(',')).join('\\n');
  
  // 다운로드
  var blob = Utilities.newBlob(csv, 'text/csv', 'practice-content.csv');
  DriveApp.createFile(blob);
}
```

### Excel VBA로 자동화
```vba
Sub ExportToCSV()
    Dim FilePath As String
    FilePath = "C:\\practice-content.csv"
    ActiveWorkbook.SaveAs Filename:=FilePath, FileFormat:=xlCSV
End Sub
```

### Python 스크립트로 웹 스크래핑
```python
import csv
import requests
from bs4 import BeautifulSoup

# 웹 스크래핑 (저작권 주의!)
url = "https://example.com/japanese-words"
response = requests.get(url)
soup = BeautifulSoup(response.content, 'html.parser')

# 데이터 추출
words = []
for item in soup.find_all('div', class_='word-item'):
    content = item.find('span', class_='kanji').text
    reading = item.find('span', class_='kana').text
    romaji = item.find('span', class_='romaji').text
    words.append([content, reading, romaji, ''])

# CSV 저장
with open('practice-content.csv', 'w', newline='', encoding='utf-8') as f:
    writer = csv.writer(f)
    writer.writerow(['content', 'reading', 'romaji', 'title'])
    writer.writerows(words)
```

## 💡 팁

### 1. CSV 파일 만들 때
- UTF-8 인코딩 사용 (일본어 깨짐 방지)
- 쉼표(,)가 내용에 포함되면 큰따옴표(")로 감싸기
- Excel 대신 Google Sheets 사용 추천 (UTF-8 자동)

### 2. 대량 데이터 처리
- 1000개 이상: 여러 파일로 나눠서 업로드
- 각 파일당 100~500개 권장

### 3. 데이터 출처
- **합법적 출처 사용**: JLPT 공식 단어장, 교과서, 공개 자료
- **저작권 주의**: 개인 학습 목적으로만 사용
- **추천 사이트**:
  - Jisho.org (사전)
  - WaniKani (API 제공)
  - Anki 공유 덱

### 4. 품질 관리
- 업로드 전 샘플 데이터로 테스트
- Reading/Romaji는 선택사항이지만 추가 권장
- 오타 확인 (특히 Reading)

## 🚫 주의사항

### 저작권
- 타인의 저작물 무단 사용 금지
- 웹 스크래핑 시 robots.txt 확인
- 상업적 사용 금지

### 데이터 형식
- 빈 줄은 자동으로 무시됨
- 헤더 행은 선택사항 (있어도 무방)
- 쉼표 3개 초과 시 마지막 필드만 사용됨

## 📞 문제 해결

### Q: CSV 업로드 후 글자가 깨져요
**A:** UTF-8 인코딩으로 저장하세요
- Excel: "CSV UTF-8" 선택
- Google Sheets: 기본값이 UTF-8

### Q: 대량 업로드가 실패해요
**A:** 파일 크기를 줄이세요
- 권장: 파일당 500줄 이하
- 큰 파일은 여러 개로 나누기

### Q: Reading/Romaji를 자동으로 생성할 수 없나요?
**A:** 현재는 수동 입력만 가능합니다.
- 향후 Kuroshiro 라이브러리 연동 계획

## 🎉 완료!

이제 대량의 일본어 학습 자료를 손쉽게 추가할 수 있습니다!

**페이지:** http://localhost:3000/dashboard/library/bulk-add
