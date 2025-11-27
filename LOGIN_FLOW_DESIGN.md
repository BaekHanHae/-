# 🔐 로그인 플로우 설계 문서

## 📋 현재 설계

### 로그인 후 리다이렉트 경로
```
/login → (로그인 성공) → /dashboard
```

**목적지:** `/dashboard` (대시보드 페이지)

---

## 🔄 로그인 플로우 상세

### 1단계: 로그인 페이지 접속
```
URL: http://localhost:3000/login
```

### 2단계: 사용자 입력
- **Email:** admin@example.com
- **Password:** password123

### 3단계: 인증 처리
**파일:** `app/lib/actions.ts` - `authenticate()` 함수

```typescript
export async function authenticate(
    prevState: string | undefined,
    formData: FormData,
) {
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;

    // NextAuth signIn 호출
    const result = await signIn("credentials", { 
        redirect: false,  // 자동 리다이렉트 비활성화
        email, 
        password 
    }) as any;

    if (result?.error) {
        return "Invalid credentials.";  // 에러 메시지 반환
    }

    return "success";  // 성공 시 "success" 반환
}
```

### 4단계: 클라이언트 리다이렉트
**파일:** `app/login/page.tsx`

```typescript
export default function LoginPage() {
    const router = useRouter();
    const [errorMessage, dispatch, isPending] = useActionState(
        authenticate,
        undefined
    );

    // ⭐ 핵심: 성공 시 /dashboard로 리다이렉트
    useEffect(() => {
        if (errorMessage === "success") {
            router.push("/dashboard");  // 대시보드로 이동
        }
    }, [errorMessage, router]);

    // ... 폼 렌더링
}
```

---

## 🎯 전체 플로우 다이어그램

```
사용자
  ↓
[로그인 페이지] /login
  ↓ (이메일, 비밀번호 입력)
  ↓ (Sign in 버튼 클릭)
  ↓
[서버 액션] authenticate()
  ↓
[NextAuth] signIn("credentials")
  ↓
  ├─ ❌ 실패 → "Invalid credentials." 반환
  │              ↓
  │         에러 메시지 표시
  │
  └─ ✅ 성공 → "success" 반환
                ↓
          [useEffect 감지]
                ↓
          router.push("/dashboard")
                ↓
          [대시보드 페이지] /dashboard
                ↓
          ✅ 로그인 완료!
```

---

## 📍 주요 페이지 경로

### 인증 전
- `/` - 홈페이지 (랜딩)
- `/login` - 로그인
- `/register` - 회원가입
- `/practice` - 연습 (로그아웃 사용자는 Random Words/Sentences만)

### 인증 후
- **`/dashboard`** ⭐ (로그인 후 메인 페이지)
- `/dashboard/library` - 라이브러리 관리
- `/dashboard/library/add` - 콘텐츠 추가
- `/dashboard/library/bulk-add` - 대량 추가
- `/dashboard/library/edit/[id]` - 콘텐츠 편집
- `/practice` - 연습 (모든 모드 사용 가능)

---

## 🔒 보호된 페이지 (로그인 필요)

다음 페이지들은 `auth()`로 세션 확인:

```typescript
const session = await auth();
if (!session?.user?.id) {
    redirect("/login");  // 로그인 페이지로 강제 이동
}
```

**보호된 페이지:**
- `/dashboard/*` (모든 대시보드 페이지)

---

## 🧪 테스트 방법

### 1. 로그인 성공 플로우
```
1. http://localhost:3000/login 접속
2. Email: admin@example.com
3. Password: password123
4. "Sign in" 클릭
5. 예상 결과: /dashboard로 자동 이동
6. 화면: "Welcome back, Admin User" + 통계 표시
```

### 2. 로그인 실패 플로우
```
1. http://localhost:3000/login 접속
2. 잘못된 이메일/비밀번호 입력
3. "Sign in" 클릭
4. 예상 결과: 로그인 페이지 유지
5. 에러 메시지: "Invalid credentials."
```

### 3. 보호된 페이지 접근 (로그아웃 상태)
```
1. http://localhost:3000/dashboard 직접 접속
2. 예상 결과: /login으로 자동 리다이렉트
```

---

## 🔧 현재 상태 확인

### 코드 검증 체크리스트

✅ `app/lib/actions.ts` - authenticate() 함수
- redirect: false 설정 ✅
- "success" 반환 ✅

✅ `app/login/page.tsx` - 로그인 페이지
- useEffect 리다이렉트 로직 ✅
- router.push("/dashboard") ✅

✅ `app/dashboard/page.tsx` - 대시보드
- auth() 세션 확인 ✅
- redirect("/login") if not authenticated ✅

---

## 🚨 일반적인 문제와 해결법

### 문제 1: 로그인 후 페이지가 새로고침되지 않음
**원인:** 브라우저 캐시  
**해결:** Hard Refresh (Cmd+Shift+R)

### 문제 2: "/dashboard" 접속 시 로그인 페이지로 가지 않음
**원인:** 세션이 유지 중  
**확인:** 개발자 도구 → Application → Cookies 확인

### 문제 3: 로그인 후 계속 로그인 페이지에 머무름
**원인:** 
- useEffect가 트리거되지 않음
- errorMessage가 "success"가 아님

**디버깅:**
```typescript
useEffect(() => {
    console.log("errorMessage:", errorMessage);  // 디버그 추가
    if (errorMessage === "success") {
        router.push("/dashboard");
    }
}, [errorMessage, router]);
```

---

## 📊 현재 설계 요약

| 항목 | 값 |
|------|-----|
| **로그인 성공 후 목적지** | `/dashboard` |
| **로그인 실패 시** | `/login` (에러 메시지 표시) |
| **보호된 페이지 접근 시** | `/login`으로 리다이렉트 |
| **로그아웃 후** | `/` (홈페이지) |
| **회원가입 성공 후** | `/login` |

---

## ✅ 결론

**설계된 로그인 플로우:**
```
/login → (성공) → /dashboard
```

**현재 코드 상태:** ✅ 설계대로 구현됨

**확인 방법:**
1. 브라우저를 완전히 새로고침 (Cmd+Shift+R)
2. 시크릿 모드로 테스트
3. 콘솔에서 에러 확인

**다음 단계:**
실제 브라우저에서 수동으로 테스트하여 작동 확인
