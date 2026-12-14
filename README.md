# Happy Birthday, Pehansi! 🎂✨

A birthday surprise website featuring a mini-game (*Catch the Birthday Magic*) that unlocks an interactive birthday cake and personalized wish card.

## Host on GitHub Pages

1. Create a new repository on [GitHub](https://github.com/new) (for example, `pehansi-birthday`). Do **not** initialize it with a README or `.gitignore` since this folder already has them.
2. Push this local repository to GitHub:
   ```bash
   git remote add origin https://github.com/<your-username>/<your-repo-name>.git
   git push -u origin main
   ```
3. On GitHub, open your repository's **Settings → Pages**.
4. Under **Build and deployment → Source**, choose **Deploy from a branch**.
5. Select branch **`main`** and folder **`/ (root)`**, then click **Save**.
6. Wait ~1–2 minutes and GitHub will give you a live link like:
   `https://<your-username>.github.io/<your-repo-name>/`

## Customize the Message

Open `script.js` and edit the `BIRTHDAY_CONFIG` object at the top to update `senderName`, `wishParagraph1`, `wishParagraph2`, or `highlights`.
