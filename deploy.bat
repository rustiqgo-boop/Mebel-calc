@echo off
chcp 65001 >nul
setlocal
cd /d "%~dp0"

echo ============================================
echo   Выгрузка mebel-calc-pwa на GitHub
echo ============================================
echo.

where git >nul 2>&1
if errorlevel 1 (
    echo [ОШИБКА] Git не найден в системе.
    echo Установите Git for Windows: https://git-scm.com/download/win
    echo.
    pause
    exit /b 1
)

git rev-parse --is-inside-work-tree >nul 2>&1
if errorlevel 1 (
    echo [ОШИБКА] Эта папка не является Git-репозиторием.
    echo Положите deploy.bat в корневую папку репозитория mebel-calc-pwa.
    echo.
    pause
    exit /b 1
)

set "BRANCH="
for /f "delims=" %%i in ('git branch --show-current 2^>nul') do set "BRANCH=%%i"
if "%BRANCH%"=="" set "BRANCH=main"

echo Ветка: %BRANCH%
echo.
echo Изменённые файлы:
git -c core.quotepath=false status -s
echo.

echo [1/3] Добавление файлов (git add -A)...
git add -A
if errorlevel 1 (
    echo.
    echo [ОШИБКА] Не удалось выполнить git add.
    echo.
    pause
    exit /b 1
)

git diff --cached --quiet
if errorlevel 1 (
    echo [2/3] Создание коммита...
    git commit -m "Update %date% %time:~0,5%"
    if errorlevel 1 (
        echo.
        echo [ОШИБКА] Не удалось создать коммит.
        echo Проверьте, заданы ли имя и email в Git:
        echo   git config --global user.name "Rustam"
        echo   git config --global user.email "ваша_почта_на_GitHub"
        echo.
        pause
        exit /b 1
    )
) else (
    echo [2/3] Новых изменений в файлах нет. Проверяю неотправленные коммиты...
)

echo.
echo [3/3] Отправка на GitHub (git push)...
git push -u origin "%BRANCH%"
if errorlevel 1 (
    echo.
    echo [ОШИБКА] Не удалось отправить изменения на GitHub.
    echo Возможные причины:
    echo   - нет интернета или требуется VPN
    echo   - нужна авторизация в GitHub ^(окно входа / токен^)
    echo   - на GitHub есть более свежие коммиты ^(нужно выполнить git pull^)
    echo.
    pause
    exit /b 1
)

echo.
echo ============================================
echo   ГОТОВО! Обновление отправлено на GitHub.
echo   GitHub Pages обычно обновляется за 1-2 мин.
echo ============================================
echo.
pause
