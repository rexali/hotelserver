import express, { Application, Response, Request, NextFunction } from "express";
import { loggerHandler } from "./middleware/loggerHandler";
import { errorHandler } from "./middleware/errorHandler";
import { notFoundHandler } from "./middleware/notFoundHandler";
import partials from "express-partials";
import cookieParser from "cookie-parser";
import session from "express-session";
import csrf from "csurf";
import cors from "cors";
import { authenticated} from "./middleware/utilities";
import flash from "connect-flash";
import { config, sequelize } from "./config";
import authRouter from "./api/v1/auth/routes/user.routes";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import passport from "./api/v1/auth/passport.config";
import profileRouter from "./api/v1/profiles/routes/profile.routes";
import hostelRouter from "./api/v1/hostels/routes/hotel.routes";
import roomRouter from "./api/v1/rooms/routes/routes";
import favoriteRouter from "./api/v1/favourites/routes/favorite.routes";
import messageRouter from "./api/v1/messages/routes/message.routes";
import notificationRouter from "./api/v1/notifications/routes/notification.routes";
import bookingRouter from "./api/v1/bookings/routes/booking.routes";
import reviewRouter from "./api/v1/reviews/routes/review.routes";
import { searchRoomsHandler } from "./api/v1/rooms/handlers/searchRoomsHandler";
import { getTransactionUrl } from "./api/v1/payments/paystack/getTransactionURL";
import { verifyTransaction } from "./api/v1/payments/paystack/verifyTransaction";
import { getWebhookData } from "./api/v1/payments/paystack/getWebhookData";

declare module 'express-session' {
  interface SessionData {
    pageCount?: number;
  }
}

const app: Application = express();
const corsOption = {
  origin: ["http://localhost:5173", "https://hostel4students.vercel.app"],
  credentials: true,
  // methods: ['GET', 'HEAD', 'PUT', 'PATCH', 'POST', 'DELETE']
}

app.set('view engine', 'ejs');
app.set('views', __dirname + '/views');
app.set('view options', { defaultLayout: 'layout' });
app.use(partials());
app.use(loggerHandler);
// prevent hacker from knowing our stack
app.disable("x-powered-by");
// help set response headers
app.use(helmet())
// help validate and sanitise
// app.use(rateLimit({
//   windowMs: 15 * 60 * 1000, //15mins  
//   max: 100 // limit each ip to 100 request per WindowMs i.e 15min
// }));
app.use(cors({ ...corsOption }));
app.use(cookieParser(config.secret));
app.use(session({
  secret: config.secret,
  resave: true,
  saveUninitialized: true,
  // cookie:{
  //   secure:true,
  // }
}));
app.use(express.static(__dirname + '/public'));
// initialize newpassport
app.use(passport.initialize());
// use newpassport session
app.use(passport.session());
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
// app.use(csrf());
// app.use(csrf({ cookie: true }));
// app.use(getCsrfToken);
app.use(authenticated);
app.use(flash());
app.use(function (req: Request, res: Response, next: NextFunction) {
  if (req.session.pageCount)
    req.session.pageCount++;
  else
    req.session.pageCount = 1;
  next();
});

if (process.env.NODE_ENV = 'development') {
  ((async () => {

    // test connection and synchronise to database
    sequelize.authenticate().then(() => {
      console.log("connected with database successfully");
    }).catch((error: any) => {
      console.error("Unable to connect with database: " + error);
    });

    //  drop tables

    // sequelize.sync({ force: true }).then(() => {
    //   console.log("database synced successfully");
    // }).catch((error: any) => {
    //   console.error("Unable to sync with database: " + error);
    // })

    // alter tables
    sequelize.sync({ alter: true }).then(() => {
      console.log("database synced successfully");
    }).catch((error: any) => {
      console.error("Unable to sync with database: " + error);
    })

  }))();
}

// authentication route
app.use(config.routes.auth, authRouter);
// profiles routes
app.use(config.routes.profiles, profileRouter);
// hostels routes
app.use(config.routes.hostels, hostelRouter);
// rooms routes
app.use(config.routes.rooms, roomRouter);
// favourites routes
app.use(config.routes.favourites, favoriteRouter);
// messages routes
app.use(config.routes.messages, messageRouter);
// Notification routes
app.use(config.routes.notifications, notificationRouter);
// booking routes
app.use(config.routes.bookings, bookingRouter);
// booking routes
app.use(config.routes.bookings, bookingRouter);
// review routes
app.use(config.routes.reviews, reviewRouter);
// search routes
app.use(config.routes.search, searchRoomsHandler);
// server home
app.get(config.routes.home, (req: Request, res: Response) => {
   res.send('Welcome to Hotel Booking Application Server')
});
// check health route
app.use(config.routes.healthz, (req: Request, res: Response) => { res.send("I am healthy") });
// get csrf token route
// app.get(config.routes.csrf, (req: Request, res: Response) => {
//   let XSRF_TOKEN = req.csrfToken();
//   res.cookie('_csrf', XSRF_TOKEN);
//   res.json({ status: 'success', message: 'token generated', data: { _csrf: XSRF_TOKEN } });
// });
// paystack routes
app.use(config.routes.paystack_transaction_url, getTransactionUrl);
app.use(config.routes.paystack_verify_transaction, verifyTransaction);
app.use(config.routes.paystack_verify_wc_webhook, getWebhookData);

app.use(errorHandler);

app.use(notFoundHandler);

const server = app.listen(config.port, () => {
  console.log(`Server is running on port ${config.port}`);
});

server.keepAliveTimeout = 120 * 1000;
server.headersTimeout = 120 * 1000;

// for test purpose
// export{app}