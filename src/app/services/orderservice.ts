import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class Orderservice {

public apiurl = 'http://localhost:5217/api';


  constructor(
    private http: HttpClient
  ) { }

placeOrder(request: any): Observable<any> {

  return this.http.post(
    `${this.apiurl}/Order/PlaceOrder`,
    request
  );

}

 getUserOrders(RegistrationId: number): Observable<any> {
    return this.http.get<any[]>(
      `${this.apiurl}/Order/CustomerOrders?registrationId=${RegistrationId}`
    );
  }

  getSellerOrders(RegistrationId: number): Observable<any> {
    return this.http.get<any[]>(
      `${this.apiurl}/Order/SellerOrders?registrationId=${RegistrationId}`
    );
  }

   updateOrderStatus(orderId: number,orderStatus:string): Observable<any> {
    return this.http.put<any>(
      `${this.apiurl}/Order/UpdateOrders?orderid=${orderId}&orderstatus=${orderStatus}`,null
    );
  }
 

}
