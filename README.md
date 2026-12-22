# Singles of Sofia · Organizer Portal

[![Отвори демото](https://img.shields.io/badge/Live%20Demo-Organizer%20Portal-6B3049?style=for-the-badge)](https://singlesofsofiaportal.lovable.app/)

**Организаторски портал за събитията на Singles of Sofia.** Таблото обединява регистрациите, потвърденото участие, готовността за matching и комуникацията с участниците. Интерфейсът е на български и се адаптира за телефон, таблет и настолен екран.

**English summary.** A Bulgarian-language organizer dashboard for singles events. The frontend prototype uses sample data to demonstrate registration review, match approval and simulated email delivery.

## Основни функции

- **Събития и готовност.** Преглед на активни, предстоящи и минали събития. Регистрацията, потвърденото участие, валидният въпросник и готовността за matching се проследяват поотделно.
- **Преглед на участници.** Търсене, филтри по статус, детайли за участник и действия по регистрации, които изискват преглед. Общото търсене намира хора и събития от всяка страница.
- **Matching.** За събитията с matching порталът показва примерни резултати от избрания доставчик. Организаторът преглежда предложенията и одобрява подходящо съвпадение за участник.
- **Комуникация.** Преглед на потоците за потвърждения, напомняния, match имейли и последваща връзка. Пробното изпращане изисква изрично потвърждение и обхваща участниците с одобрен match.

Демото използва примерни данни. Действията на организатора се пазят локално в браузъра, а изпращането на имейли се симулира. Началното състояние може да се възстанови от „Настройки“.

## Страници

| Страница | Какво съдържа |
| --- | --- |
| [Табло](https://singlesofsofiaportal.lovable.app/) | Текущо събитие, показатели, календар на стъпките, активност и действия за преглед |
| [Събития](https://singlesofsofiaportal.lovable.app/events) | Списък и страници с информация за всяко събитие |
| [Участници](https://singlesofsofiaportal.lovable.app/participants) | Регистрации, въпросници, филтри и детайли |
| [Matching](https://singlesofsofiaportal.lovable.app/matching) | Готовност, текущ доставчик и стартиране на пробен matching |
| [Резултати](https://singlesofsofiaportal.lovable.app/results) | Преглед и одобряване на предложените съвпадения |
| [Автоматизации](https://singlesofsofiaportal.lovable.app/automations) | График и статус на комуникацията и пробно изпращане на match имейли |
| [Настройки](https://singlesofsofiaportal.lovable.app/settings) | Преглед на интеграции, конфигурация на matching и нулиране на примерните данни |

## Архитектура

| Път | Отговорност |
| --- | --- |
| [`src/routes/`](src/routes) | Страници и маршрути в TanStack Start |
| [`src/components/portal/`](src/components/portal) | Табло, навигация, глобално търсене, участници и резултати |
| [`src/lib/mock-data.ts`](src/lib/mock-data.ts) | Примерни събития и участници, доставчици и статуси |
| [`src/lib/prototype-state.ts`](src/lib/prototype-state.ts) | Общото състояние на одобренията, решенията и симулираните изпращания в `localStorage` |
| [`src/lib/clock.ts`](src/lib/clock.ts) | Часова зона `Europe/Sofia` за зависимите от датата статуси |

**Технологии.** React 19, TypeScript, TanStack Start и Router, Vite 8, Tailwind CSS 4, Radix UI и Vitest.

## Локално стартиране

Използвай Node.js 24 LTS и Bun за инсталиране по заключените версии.

```bash
git clone https://github.com/s-badev/singlesofsofiaportal.git
cd singlesofsofiaportal
bun install --frozen-lockfile
npm run dev
```

За тестовете изпълни `npm run test`, а за production build използвай `npm run build`.

[Отвори проекта в Lovable](https://lovable.dev/projects/45083463-cfab-436d-85ec-277b7a8ddd10)

---

**Автор** · [Стефан Бадев](https://github.com/s-badev)
