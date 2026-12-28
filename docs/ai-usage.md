# AI use in my DiDE project

## My experience

I found this project difficult. I could not have completed the implementation on my own without AI assistance. I still gained a lot of practical experience, especially while trying to understand why I could see the legend but could not add an observation.

I used ChatGPT and Codex to explore the existing code, develop the severity field, configure Docker and Render, run tests and prepare documentation. The assistant also edited the files and ran commands on my computer. I needed help interpreting the results and deciding what to try next.

## What I learned from the problems

**The local and original sites have separate databases.** My account on the original site did not work on localhost. A local test account and a local inbox made it possible to test both sign-in and email confirmation without changing the original site.

**A legend alone cannot prove that a value was saved.** The test selected High, sent the report and opened it again after reloading. At first the automated test clicked a different point. Selecting the marker by its event ID made the check reliable.

**A working local installation can hide missing setup steps.** Render stopped because a required location setting was missing. A clean Docker test also caught an attempt to create the user before a database column existed. The fixes set the hosting defaults and moved the user setup after the database changes.

AI helped me get past these problems. The most useful experience was learning to check what actually happened at each step.

## Prompts from the conversation

- “mesela çevresel önem düzeyini nasıl ekleyeceğim”
- “localhost kullandığımız için giriş yapma ve kayıt olma gibi bir işlem yapamıyoruz test için bir kullanıcı ekleyebilir miyiz giriş yapılabilir bir şekilde olsun”
- “siteyi yayınlayıp yeni bir kullanıcı oluşturalım site üzerinden ve bu kullanıcı bunları yapabiliyor mu deneyelim”
- “render ile yapalım”
- “ödevi bitirecek formata getirebilir misin”

I supplied my personal assessment in Turkish. The assistant helped write and translate this summary. [Further prompts](prompts.md)
