# 🔐 로그인 문제 해결 보고서

## 📋 문제 상황

**증상:**
- 로그인은 성공 (사용자 이름 "Hello, Admin User" 표시)
- URL이 `/login`에서 `/dashboard`로 변경되지 않음
- 로그인 폼이 계속 화면에 표시됨

## 🔍 시도한 해결 방법

### 1차 시도: Server Action + redirect()
```typescript
// app/lib/actions.ts
export async function authenticate(...) {
    const result = await signIn("credentials", {...});
    redirect("/dashboard"); // ❌ 작동 안 함
}
```
**결과:** Server Action에서 redirect()가 제대로 작동하지 않음

### 2차 시도: Client-side router.push()
```typescript
// app/login/page.tsx
useEffect(() => {
    if (errorMessage === "success") {
        router.push("/dashboard"); // ❌ 작동 안 함
    }
}, [errorMessage]);
```
**결과:** useActionState와 함께 사용 시 페이지가 새로고침되어 무시됨

### 3차 시도: window.location.href
```typescript
if (result?.ok) {
    window.location.href = "/dashboard"; // ❌ 작동 안 함
}
```
**결과:** Next.js App Router와 충돌

## ✅ 최종 해결 방법

### NextAuth 자동 리다이렉트 사용

```typescript
"use client";

import { signIn } from "next-auth/react";

export default function LoginPage() {
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        
        const formData = new FormData(e.currentTarget);
        const email = formData.get("email") as string;
        const password = formData.get("password") as string;

        // NextAuth가 자동으로 리다이렉트 처리
        await signIn("credentials", {
            email,
            password,
            callbackUrl: "/dashboard",  // 성공 시 이동할 경로
        });
    };
    
    return <form onSubmit={handleSubmit}>...</form>;
}
```

## 🎯 핵심 변경 사항

1. **Server Action 제거**
   - `authenticate()` 함수 사용하지 않음
   - 클라이언트에서 직접 `signIn()` 호출

2. **자동 리다이렉트 활성화**
   - `redirect: false` 제거
   - `callbackUrl: "/dashboard"` 추가
   - NextAuth가 성공 시 자동으로 리다이렉트

3. **코드 단순화**
   - `useActionState` 제거
   - `useEffect` 제거
   - `useState`만 사용

## 📊 로그인 플로우 (최종)

```
사용자가 /login 접속
    ↓
이메일/비밀번호 입력
    ↓
"Sign in" 버튼 클릭
    ↓
handleSubmit() 실행
    ↓
signIn("credentials", {
    email,
    password,
    callbackUrl: "/dashboard"
}) 호출
    ↓
NextAuth가 인증 처리
    ↓
    ├─ ❌ 실패 → NextAuth가 에러 페이지로 이동
    │
    └─ ✅ 성공 → NextAuth가 /dashboard로 자동 리다이렉트
                  ↓
              대시보드 페이지 표시
                  ↓
              ✅ 완료!
```

## 🧪 테스트 방법

1. **브라우저 완전 새로고침** (Cmd+Shift+R)
2. http://localhost:3000/login 접속
3. 로그인:
   - Email: `admin@example.com`
   - Password: `password123`
4. "Sign in" 클릭
5. **예상 결과:**
   - ✅ URL이 자동으로 `/dashboard`로 변경
   - ✅ 대시보드 화면 표시
   - ✅ "Welcome back, Admin User" 표시

## 📝 주요 교훈

1. **Server Actions의 제한**
   - Server Actions에서 `redirect()`는 제한적으로 작동
   - 폼 제출 후 리다이렉트는 클라이언트에서 처리하는 것이 안전

2. **NextAuth의 설계**
   - `signIn()`은 자동 리다이렉트를 기본으로 지원
   - `redirect: false`는 특별한 경우에만 사용

3. **Next.js App Router**
   - 클라이언트/서버 경계를 명확히 이해해야 함
   - Router 관련 로직은 클라이언트 컴포넌트에서 처리

## ✅ 최종 파일

### `/app/login/page.tsx` (최종 버전)
- 클라이언트 컴포넌트
- NextAuth `signIn` 직접 사용
- 자동 리다이렉트 활성화
- 간단하고 안정적

## 🎉 결론

NextAuth의 기본 기능(자동 리다이렉트)을 사용하는 것이 가장 안정적이고 간단한 해결책입니다!
