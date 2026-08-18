import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, AbstractControl, ValidationErrors } from '@angular/forms';
import { Registerservice } from '../services/Registerservice';
import { RouterLink } from '@angular/router';
import { CommonService } from '../services/common-service';

@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './register.html',
  styleUrl: './register.scss',
})
export class Register {
  registrationForm!: FormGroup;
  states: any[] = [];
  districts: any[] = [];
  subDistricts: any[] = [];

  constructor(private fb: FormBuilder, private registerService: Registerservice, private commonservice: CommonService) {
    this.registrationForm = this.fb.group({
      FirstName: ['', [Validators.required, Validators.minLength(2),Validators.maxLength(50),Validators.pattern(/^[a-zA-Z ]+$/)]],
      LastName: ['', [Validators.required,Validators.minLength(2),Validators.maxLength(50),Validators.pattern(/^[a-zA-Z ]+$/)]],
      Mobile: ['',  [Validators.required,Validators.pattern(/^[6-9][0-9]{9}$/)]],
      Password: ['', [Validators.required,Validators.minLength(8),Validators.maxLength(20),Validators.pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]+$/)]],
      ConfirmPassword: ['', Validators.required],
      Gender: ['', Validators.required],
      Email: ['', [Validators.required, Validators.email]],
      Country: ['India', Validators.required],
      State: ['', Validators.required],
      District: ['', Validators.required],
      Subdistrict: ['', Validators.required],

      Pincode: ['', [Validators.required, Validators.pattern(/^[1-9][0-9]{5}$/)]],
      Address: ['', Validators.required],
      Role: ['Customer', Validators.required],
      // Seller fields
      VillageName: ['',],
      ShopName: [''],
      ShopImage: [null],
      ShopGovtRegistrationId: ['']
    },
  {

      // FormGroup-level validation
      validators: this.passwordMatchValidator

    });
  }
  ngOnInit(): void {

    this.getStates();
  }
   passwordMatchValidator(form: AbstractControl): ValidationErrors | null {

    const password = form.get('Password')?.value;
    const confirmPassword = form.get('ConfirmPassword')?.value;

    if (!password || !confirmPassword) {
      return null;
    }

    if (password !== confirmPassword) {
      return {
        passwordMismatch: true
      };
    }

    return null;
  }
  getStates(): void {
    this.commonservice.getStates().subscribe({

      next: (response) => {

        this.states = response;

      },

      error: (error) => {

        console.error('Error loading states', error);

      }

    });
  }

  onStateChange(event: any): void {
    const stateId = event.target.value;
      this.registrationForm.get('District')?.reset();
    this.registrationForm.get('Subdistrict')?.reset();

    this.commonservice.getDistrictsByStateId(stateId).subscribe({

      next: (response) => {

        this.districts = response;

        this.subDistricts = [];

      },

      error: (error) => {

        console.error('Error loading districts', error);

      }

    });

  }
  onDistrictChange(event: any): void {

const districtId = event.target.value;
 this.registrationForm.get('Subdistrict')?.reset();
this.commonservice.getSubDistrictsByDistrictId(districtId).subscribe({
next: (response) => {
this.subDistricts = response;
},
error: (error) => {
console.error('Error loading sub districts', error);
}
});
}
  onRoleChange(): void {

    const role = this.registrationForm.get('Role')?.value;
    const VillageName = this.registrationForm.get('VillageName');
    const shopName = this.registrationForm.get('ShopName');
    const shopImage = this.registrationForm.get('ShopImage');
    const shopGovtId = this.registrationForm.get('ShopGovtRegistrationId');

    if (role === 'Seller') {

      VillageName?.setValidators([
        Validators.required,
        Validators.minLength(2),
        Validators.maxLength(100)
      ]);
      shopName?.setValidators([
        Validators.required,
        Validators.minLength(2),
        Validators.maxLength(100)
      ]);

      shopImage?.setValidators([
        Validators.required
      ]);

      shopGovtId?.setValidators([
        Validators.required,
        Validators.minLength(3),
        Validators.maxLength(50)
      ]);

    } else {
      VillageName?.clearValidators();
      shopName?.clearValidators();
      shopImage?.clearValidators();
      shopGovtId?.clearValidators();

      VillageName?.reset();
      shopName?.reset();
      shopImage?.reset();
      shopGovtId?.reset();
    }
VillageName?.updateValueAndValidity();
    shopName?.updateValueAndValidity();
    shopImage?.updateValueAndValidity();
    shopGovtId?.updateValueAndValidity();
  }
  onShopImageSelected(event: any): void {
    const file = event.target.files[0];

    if (file) {
      this.registrationForm.patchValue({
        ShopImage: file
      });

      this.registrationForm.get('ShopImage')?.updateValueAndValidity();

      console.log('Selected file:', file);
    }
  }
  onSubmit() {
    if (this.registrationForm.invalid) {
      this.registrationForm.markAllAsTouched();
      return;
    }

    const formData = this.registrationForm.value;
    console.log("formdata", formData);

    this.registerService.createCitizen(formData)
      .subscribe({
        next: (res) => {
          console.log("Success:", res);
          alert("Data saved successfully");
          this.registrationForm.reset();
        },
        error: (err) => {
          console.error("Error:", err);
          alert("API call failed");
        }
      });
  }

}

