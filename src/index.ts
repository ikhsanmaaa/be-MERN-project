import express from "express";
import router from "./routes/api";
import bodyParser from "body-parser";
import db from "./utils/db";
import docs from "./docs/route";
import cors from "cors";
import errorMiddleware from "./middlewares/error.middleware";

// Express 4 tidak menangkap error dari handler async. Tanpa ini, satu handler
// yang melempar setelah response terkirim mematikan seluruh API (semua klien 502).
// Proses tetap hidup; request yang bermasalah tidak dapat balasan dan tercatat di log.
process.on("unhandledRejection", (reason) => {
  console.error("[unhandledRejection]", reason);
});

async function init() {
  try {
    const result = await db();
    const app = express();
    const PORT = 3000;

    app.disable("x-powered-by");

    // Frontend dan API satu origin (ticket.ikhsanma.my.id), jadi CORS tidak dibutuhkan.
    // Daftar putih eksplisit, bukan cors() default `*`, supaya tidak jadi lubang
    // pada hari autentikasi dipindah ke cookie.
    app.use(
      cors({
        origin: ["https://ticket.ikhsanma.my.id"],
        methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
      }),
    );
    app.use(bodyParser.json());
    app.use("/api", router);

    docs(app);

    app.use(errorMiddleware.serverRoute());
    app.use(errorMiddleware.serverError());

    app.get("/", (req, res) => {
      res.status(200).json({
        message: "server is running!",
        data: null,
      });
    });

    app.listen(PORT, () =>
      console.log(`server is running on http://localhost:${PORT}`),
    );
  } catch (error) {
    console.log(error);
  }
}

init();
