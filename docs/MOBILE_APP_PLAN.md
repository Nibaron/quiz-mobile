# Quiz Mobile App: plan আর অবস্থা

> **Stack:** React Native 0.89 (CLI) · TypeScript · TanStack Query · Zustand + MMKV · NativeWind
> **Backend:** এখনকার API (`lws-quiz-api`, পরে gateway + Java)। App-এর জন্য backend-এ কিছু বদলানো হয়নি।

---

## ০. মূল সিদ্ধান্ত
| বিষয় | সিদ্ধান্ত | কারণ |
|---|---|---|
| Platform | আগে Android, পরে iOS | Windows-এ iOS build হয় না, Mac বা cloud macOS লাগবে |
| কার জন্য | শুধু সাধারণ user | Admin panel web-এই থাকবে |
| Backend | বদল ছাড়া | Java migration-এর "নতুন feature বন্ধ" নিয়ম ভাঙে না |
| API type | `quiz-platform/api-contract/openapi.yaml` থেকে (`npm run api:types`) | Contract বদলালে type error-এ ধরা পড়ে |
| Practice | Quiz জমা দেওয়ার পরেই খোলে | API জমা দেওয়ার আগেই সঠিক উত্তর পাঠায়; আগে practice দিলে leaderboard নষ্ট হতো |

## ১. ধাপগুলো
| ধাপ | কাজ | অবস্থা |
|---|---|---|
| ০. প্রস্তুতি | Toolchain, repo, খালি app | ✅ |
| ১. ভিত্তি | Theme, navigation, API client, bn/en, "server জাগছে" banner | ✅ |
| ২. Login আর browse | Register, login, token refresh, category, search, ❤️ | ✅ |
| ৩. Quiz | প্রশ্ন, resume, submit, result, leaderboard | ✅ |
| ৪. Profile আর Progress | নাম, ছবি, password, ইতিহাস, streak | ✅ |
| ৫. Mobile feature | Offline practice, আমার ভুলগুলো, reminder, share | ✅ |
| ৬. Release | নিচের তালিকা | ⬜ |

**যাচাই:** ধাপ ০-৫ Android emulator-এ চালিয়ে দেখা হয়েছে (আলাদা test server-এ)। আসল phone আর iOS-এ এখনো চালানো হয়নি।

**জানা সীমাবদ্ধতা:** Android 14 থেকে reminder ঠিক সময়ে না এসে সর্বোচ্চ প্রায় ১ ঘণ্টা দেরিতে আসতে পারে (battery বাঁচানোর নিয়ম)।

## ২. Release-এর আগে যা লাগবে
- [ ] **নিজের domain:** Install হওয়া app-এর ভেতরে API-র ঠিকানা বসানো থাকে। `api.<domain>` হলে আজ Render আর পরে gateway-তে পাঠানো যাবে, app না বদলেই। তারপর `.env`-এর `API_URL` বদলানো।
- [ ] **Account delete:** Play Store-এর নিয়ম, app আর web দুই জায়গাতেই। API-তে নেই (`DELETE /users/me` লাগবে)।
- [ ] **Forgot password:** API-তে নেই। বাধ্যতামূলক না, তবে না থাকলে password ভুলে গেলে account হারিয়ে যায়।
- [ ] **Package name চূড়ান্ত করা:** এখন `com.nibaron.quizmobile`। Store-এ দেওয়ার পরে আর বদলানো যায় না।
- [ ] **Release keystore:** বানিয়ে নিরাপদে রাখা। হারালে app update করা যায় না।
- [ ] **Privacy policy** page আর Data safety form।
- [ ] **Closed testing:** নতুন personal Play account হলে ১২ জন tester, টানা ১৪ দিন।
- [ ] **Crash report (Sentry):** আলাদা project-এর DSN লাগবে।

## ৩. পরে (backend-এর Goal 3-এর সাথে)
Push notification, timer exam, প্রশ্নের ব্যাখ্যা, study portal, comment, Google login, iOS।

> **মনে রাখা:** Goal 2-তে API v2 এলে v1 সাথে সাথে বন্ধ করা যাবে না, কারণ পুরনো app version অনেকের phone-এ থেকে যাবে।
