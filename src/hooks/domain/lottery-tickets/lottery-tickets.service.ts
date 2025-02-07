// import { HttpClient } from '@angular/common/http';
// import { Injectable } from '@angular/core';
// import { Response } from "@fuse/response.types";
// import { FuseConfirmationService } from "@fuse/services/confirmation";
// import {
//     OtpValidReq,
//     ResPaginationModel,
//     TicketActivityRes, TicketDecodeRes,
//     TicketRes
// } from "./types";
// @Injectable({
//     providedIn: 'root',
// })
// export class LotteryTicketService {

//     constructor(
//         public httpClient: HttpClient,
//         private _fuseConfirmationService: FuseConfirmationService,
//     ) {

//     }


//     getTickets(param: { pageIndex: number, pageSize: number, ticketPeriodId: string }) {


//         return this.httpClient.get<Response<ResPaginationModel<TicketRes[]>>>(`api/lottery-tickets`, {
//             params: {
//                 pageIndex: param.pageIndex,
//                 pageSize: param.pageSize,
//                 ticketPeriodId: param.ticketPeriodId
//             }
//         })
//     }

//     decode(ticketId: string) {
//         return this.httpClient.post<Response<TicketDecodeRes>>(`api/lottery-tickets/decode`, { ticketId })
//     }

//     checkValid(formData: FormData, ticketPeriodId: string) {
//         return this.httpClient.post<Response<null>>(`api/lottery-tickets/check-valid-csv/${ticketPeriodId}`, formData);
//     }
//     patch(formData: FormData, ticketPeriodId: string, otp: string, phoneNumber: string,rewardDate:string) {
//         return this.httpClient.post<Response<{statusCode : number}>>(`api/lottery-tickets/patch`, formData, {
//             params: {
//                 otp: otp,
//                 phoneNumber: phoneNumber,
//                 ticketPeriodId: ticketPeriodId,
//                 rewardDate: rewardDate
//             }
//         });
//     }



//     getActivities() {
//         return this.httpClient.get<Response<TicketActivityRes[]>>(`api/lottery-tickets/activities`,)
//     }

//     verifyOTP(req: OtpValidReq) {
//         return this.httpClient.post<Response<{
//             total: number
//             listReview: TicketRes[], statusCode: number
//             listNotValidCount: number,
//             type: 'CSV' | 'ZIP'

//         }>>(`api/lottery-tickets/verify-otp`, req.file, {
//             params: {

//                 ticketPeriodId: req.ticketPeriodId,
//             }
//         });
//     }
// }




