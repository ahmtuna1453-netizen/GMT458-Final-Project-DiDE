# AI use in my DiDE project

## Where I needed help

I had already forked DiDE and started it in Docker, but I was unsure what to add. I asked for a project idea and step-by-step help. We settled on a question a reporter could answer when placing a point on the map. How serious does this problem look?

The hardest part for me was getting from a working map to a saved report. I relied on ChatGPT and Codex for explanations, code changes, automated tests, deployment and help drafting the report. I needed that support to finish, and I gained practical experience by following the project from localhost to a public URL.

## What went wrong and what I learned

**I could see the colours, but where was the choice?** The legend showed Low, Medium and High. The selector was inside the report form. To test it, a signed-in reporter had to click inside the campus boundary, choose a level and save. The browser test initially opened a different marker. Matching the event ID after reloading confirmed that the same report still showed High.

**Why did my usual login fail?** I expected my original DiDE account to work on localhost. The two installations use separate databases. A local test account let me try the form. Mailpit also made it possible to follow a new account’s verification link without sending email outside the computer.

**Why did a clean installation fail?** My local database already had a column called `dependent_company`. On GitHub the setup tried to add the test user before creating that column. Moving account creation after the database setup fixed the problem. This showed me why testing on a fresh database matters when someone else will run the project.

I now check which server I am using, which account I signed in with and which record I reopened. Those three checks made the biggest difference for me.

## Selected prompts, paraphrased in Turkish

- DiDE projesini Docker’da çalıştırdım. Bir özellik seçmeme ve adım adım ilerlememe yardımcı olur musun?
- Haritanın sağ altında üç renk görüyorum. Çevresel önem düzeyini nereden seçebilirim?
- Yerel sürümde giriş yapabilmek için bir test hesabı oluşturabilir miyiz?
- Render’da yayımladıktan sonra kayıt eklemeyi nasıl test edebiliriz?

I described my experience in Turkish. AI helped me draft and translate this reflection. [Selected original prompts](prompts.md)
