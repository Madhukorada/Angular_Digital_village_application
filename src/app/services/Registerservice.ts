import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class Registerservice {
  public apiurl= 'http://localhost:5217/api'
  constructor(private http: HttpClient) { }
  
  createCitizen(data: any): Observable<any> {
    
  const formData = new FormData();

  Object.keys(data).forEach(key => {
    const value =data[key];
    if(value!==null && value !== undefined){
      formData.append(key, data[key]);
    }
    
  });
formData.forEach((value,key)=>{
  console.log(key,value)
})
  return this.http.post(`${this.apiurl}/Seller/RegisterSeller`, formData);
}
// createCitizen(data: any): Observable<any> {
//   return this.http.post(
//     `${this.apiurl}Seller/RegisterSeller`,
//     data
//   );
// }
}
