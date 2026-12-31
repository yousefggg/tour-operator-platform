# EverRidge · Клиент

React, TypeScript, React Router и CSS Modules. Полный запуск описан в [корневом README](../README.md).

## Локальная проверка

```bash
npm ci --legacy-peer-deps
npx tsc --noEmit
npm run build
```

В контейнере Nginx отдаёт сборку и пересылает запросы `/api/v1` и WebSocket в шлюз. Для проверки авторизации, чата и заявок используйте [приложение через Compose](http://localhost:3000).

- [Главная](src/home)
- [Каталог и оформление](src/catalog)
- [Учётная запись и поддержка](src/account)
- [Панель оператора](src/admin)
