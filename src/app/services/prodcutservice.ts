import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, tap } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class Prodcutservice {
  public apiurl = 'http://localhost:5217/api';


  constructor(
    private http: HttpClient
  ) { }

  AddProdcut(formData: FormData): Observable<any> {

    console.log('Sending Product FormData:');

    formData.forEach((value, key) => {

      console.log(key, value);

    });

    return this.http.post<any>(
      `${this.apiurl}/Product/AddProduct`,
      formData
    );

  }


  // getProducts(): Observable<any> {
  //   return this.http.get<any[]>(
  //     `${this.apiurl}/Product/GetAllProducts`
  //   );
  // }
   getCategories(): Observable<any> {
    return this.http.get<any[]>(
      `${this.apiurl}/Product/GetCategories`
    );
  }
  getProductsbyid(RegistrationId: number): Observable<any> {
    return this.http.get<any[]>(
      `${this.apiurl}/Product/GetByIdProduct/${RegistrationId}`
    );
  }
 

  // UPDATE

  updateProduct(
    productId: number,
    formData: FormData
  ): Observable<any> {

    return this.http.put(
      `${this.apiurl}/Product/UpdateProduct`,
      formData
    );

  }


  // DELETE

  deleteProduct(
    productId: number
  ): Observable<any> {

    return this.http.delete<any>(
      `${this.apiurl}/Product/DeleteProduct/${productId}`
    );

  }
  getshops(): Observable<any>{
    return this.http.get<any[]>(`${this.apiurl}/Seller/Getshops`);
  }

}
