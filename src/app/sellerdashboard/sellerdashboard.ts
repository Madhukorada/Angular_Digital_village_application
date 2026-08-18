import { DatePipe } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router} from '@angular/router';
import { Orderservice } from '../services/orderservice';
import { Prodcutservice } from '../services/prodcutservice';
declare var bootstrap: any;
@Component({
  selector: 'app-sellerdashboard',
  imports: [ ReactiveFormsModule, DatePipe],
  templateUrl: './sellerdashboard.html',
  styleUrl: './sellerdashboard.scss',
})
export class Sellerdashboard  implements OnInit {

  products: any[] = [];
  productForm: FormGroup;

  username: string | null = null;

  selectedProductImage: File | null = null;
isEditMode: boolean = false;
selectedProductId: number = 0;
  Registrationid: number = 0;

  Categories: any[] = [];


  // ==========================================
  // SCREEN
  // ==========================================

  currentScreen: string = 'dashboard';


  // ==========================================
  // ORDERS
  // ==========================================

  sellerOrders: any[] = [];

  recentOrders: any[] = [];


  // ==========================================
  // DASHBOARD COUNTS
  // ==========================================

  productsCount: number = 0;

  pendingOrdersCount: number = 0;

  todaySales: number = 0;


  constructor(
    private fb: FormBuilder,
    private productService: Prodcutservice,
    private orderService: Orderservice,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {
this.productForm = this.fb.group({

      ProductName: ['', Validators.required],
      ProductQuantity: [0,[Validators.required,Validators.min(1)]],
      ProductPrice: [0,[Validators.required,Validators.min(0)]],
      ProductDiscount: [0, [Validators.min(0),Validators.max(100)]],
      ProductCategory: [0, Validators.required],
      RegistrationId: [0, Validators.required],
      ProductUnitValue:[0,Validators.required],
      ProductUnit:['',Validators.required],
IsActive:[true,Validators.required]
});

  }


  ngOnInit(): void {

    this.Registrationid =
      Number(
        localStorage.getItem('registrationId')
      );

    this.username = localStorage.getItem('username');
    this.getCategories();

    this.getSellerOrders(this.Registrationid);

    this.getProductsCount();
    this.getSellerProducts(this.Registrationid);

  }


  // ==========================================
  // DASHBOARD
  // ==========================================

  showDashboard(): void {

    this.currentScreen =
      'dashboard';

    this.getSellerOrders(this.Registrationid);

  }


  // ==========================================
  // PRODUCTS
  // ==========================================

  showProducts(): void {

    this.currentScreen =
      'products';

  }
getSellerProducts(Registrationid:number): void {

  if (!Registrationid) {
    console.error(
      'Seller RegistrationId not found'
    );
    return;
  }
  this.productService
    .getProductsbyid(Registrationid)
    .subscribe({
      next: (response) => {

        this.products = response;

        this.cdr.detectChanges();

      },

      error: (error) => {

        console.error(
          'Get seller products error:',
          error
        );

      }

    });

}

openAddProductModal(): void {

  this.isEditMode = false;

  this.selectedProductId = 0;

  this.selectedProductImage = null;

  this.productForm.reset({

    ProductId: 0,

    ProductName: '',

    ProductQuantity: 0,

    ProductPrice: 0,

    ProductDiscount: 0,

    ProductCategory: '',

    RegistrationId:
      this.Registrationid,

    ProductUnitValue: 0,

    ProductUnit: '',

    IsActive: true

  });

  const modalElement =
    document.getElementById(
      'productModal'
    );

  if (modalElement) {

    const modal =
      new bootstrap.Modal(
        modalElement
      );

    modal.show();

  }

}
openEditProductModal(product: any): void {

  this.isEditMode = true;

  this.selectedProductId = Number(product.productId);

  this.selectedProductImage = null;

  this.productForm.patchValue({

    ProductName: product.productName,

    ProductQuantity: product.productQuantity,

    ProductPrice: product.productPrice,

    ProductDiscount: product.productDiscount ?? 0,

    ProductCategory: product.productCategory,

    RegistrationId: this.Registrationid,

    ProductUnitValue: product.productUnitValue,

    ProductUnit: product.productUnit,

    IsActive: product.isActive === true || product.isActive === 1

  });

  const modalElement =
    document.getElementById('productModal');

  if (modalElement) {

    const modal =
      bootstrap.Modal.getOrCreateInstance(
        modalElement
      );

    modal.show();

  }

}

closeProductModal(): void {

  const modalElement =
    document.getElementById(
      'productModal'
    );

  if (modalElement) {

    const modal =
      bootstrap.Modal.getInstance(
        modalElement
      );

    if (modal) {

      modal.hide();

    }

  }

  this.productForm.reset();

  this.selectedProductImage = null;

  this.isEditMode = false;

  this.selectedProductId = 0;

}


  // ==========================================
  // ORDERS
  // ==========================================

  showOrders(): void {

    this.currentScreen =
      'orders';

    this.getSellerOrders(this.Registrationid);

  }


  // ==========================================
  // GET SELLER ORDERS
  // ==========================================

  getSellerOrders(registrationId:number): void {

    if (!this.Registrationid) {

      return;

    }


    this.orderService
      .getSellerOrders(registrationId)
      .subscribe({

        next: (response: any[]) => {

          this.sellerOrders =
            response;


          // Recent orders

          this.recentOrders =
            response.slice(0, 5);


          // Pending count

          this.pendingOrdersCount =
            response.filter(
              x =>
                x.orderStatus === 'Pending'
            ).length;


          // Today's sales

          this.calculateTodaySales();


          this.cdr.detectChanges();

        },


        error: (error) => {

          console.error(
            'Get seller orders error:',
            error
          );

        }

      });

  }


  // ==========================================
  // TODAY SALES
  // ==========================================

  calculateTodaySales(): void {

    const today =
      new Date();


    this.todaySales = 0;


    this.sellerOrders.forEach(order => {

      const orderDate =
        new Date(order.orderDate);


      const sameDay =
        orderDate.getDate() ===
          today.getDate() &&

        orderDate.getMonth() ===
          today.getMonth() &&

        orderDate.getFullYear() ===
          today.getFullYear();


      if (sameDay) {

        this.todaySales +=
          Number(order.totalAmount);

      }

    });

  }


  // ==========================================
  // UPDATE ORDER STATUS
  // ==========================================

  updateOrderStatus(
  orderId: number,
  orderStatus: string
): void {

  let confirmMessage = '';

  if (orderStatus === 'Packing') {

    confirmMessage =
      `Do you want to move Order #${orderId} to Packing?`;

  }
  else if (orderStatus === 'Out for Delivery') {

    confirmMessage =
      `Do you want to mark Order #${orderId} as Out for Delivery?`;

  }
  else if (orderStatus === 'Delivered') {

    confirmMessage =
      `Do you want to mark Order #${orderId} as Delivered?`;

  }


  const confirmUpdate =
    confirm(confirmMessage);


  if (!confirmUpdate) {

    return;

  }


  this.orderService
    .updateOrderStatus(
      orderId,
      orderStatus
    )
    .subscribe({

      next: (response) => {

        console.log(
          'Order status updated:',
          response
        );


        alert(
          `Order #${orderId} status updated to ${orderStatus}.`
        );


        // Reload orders

        this.getSellerOrders(this.Registrationid);

      },


      error: (error) => {

        console.error(
          'Update order status error:',
          error
        );


        alert(
          'Unable to update order status.'
        );

      }

    });

}


  // ==========================================
  // PRODUCT COUNT
  // ==========================================

  getProductsCount(): void {

    this.productService
      .getProductsbyid(this.Registrationid)
      .subscribe({

        next: (response: any[]) => {

          this.productsCount =
            response.length;

          this.cdr.detectChanges();

        },

        error: (error) => {

          console.error(
            'Get product count error:',
            error
          );

        }

      });

  }


  // ==========================================
  // CATEGORIES
  // ==========================================

  getCategories(): void {

    this.productService
      .getCategories()
      .subscribe({

        next: (response) => {

          this.Categories =
            response;

          this.cdr.detectChanges();

        },

        error: (error) => {

          console.error(
            'Get categories error:',
            error
          );

        }

      });

  }


  // ==========================================
  // SAVE PRODUCT
  // ==========================================

  saveProduct(): void {

    if (this.productForm.invalid) {

      this.productForm.markAllAsTouched();

      return;

    }


    if (this.isEditMode) {

      this.updateProduct();

    } else {

      this.addProduct();

    }

  }

  addProduct(): void {

    const formData =
      this.createFormData();


    this.productService
      .AddProdcut(formData)
      .subscribe({

        next: () => {

          alert('Product added successfully');

          this.closeProductModal();

          this.getSellerProducts(this.Registrationid);

        },

        error: (error) => {

          console.error(error);

          alert('Unable to add product');

        }

      });

  }
  


 

  updateProduct(): void {

    if (this.selectedProductId === null) {

      return;

    }


    const formData =
      this.createFormData();
 formData.append(
    'ProductId',
    this.selectedProductId.toString()
  );

    this.productService
      .updateProduct(
        this.selectedProductId,
        formData
      )
      .subscribe({

        next: () => {

          alert('Product updated successfully');

          this.closeProductModal();

          
          this.getSellerProducts(this.Registrationid);

        },

        error: (error) => {

          console.error(error);

          alert('Unable to update product');

        }

      });

  }


  


  // ==========================================
  // CREATE FORM DATA
  // ==========================================

  private createFormData(): FormData {

  const formData = new FormData();

  formData.append(
    'ProductName',
    this.productForm.value.ProductName
  );

  formData.append(
    'ProductQuantity',
    this.productForm.value.ProductQuantity.toString()
  );

  formData.append(
    'ProductPrice',
    this.productForm.value.ProductPrice.toString()
  );

  formData.append(
    'ProductDiscount',
    (this.productForm.value.ProductDiscount ?? 0).toString()
  );

  formData.append(
    'ProductCategory',
    this.productForm.value.ProductCategory.toString()
  );

  formData.append(
    'RegistrationId',
    this.Registrationid.toString()
  );

  formData.append(
    'ProductUnitValue',
    this.productForm.value.ProductUnitValue.toString()
  );

  formData.append(
    'ProductUnit',
    this.productForm.value.ProductUnit
  );

  formData.append(
    'IsActive',
    this.productForm.value.IsActive ? 'true' : 'false'
  );

  if (this.selectedProductImage) {

    formData.append(
      'ProductImage',
      this.selectedProductImage
    );

  }

  return formData;
}

  // ==========================================
  // IMAGE
  // ==========================================

  onProductImageSelected(
    event: Event
  ): void {

    const input =
      event.target as HTMLInputElement;


    if (
      input.files &&
      input.files.length > 0
    ) {

      this.selectedProductImage =
        input.files[0];

    }

  }

  deleteProduct(product: any): void {

  const confirmDelete =
    confirm(
      `Do you want to delete "${product.productName}"?`
    );

  if (!confirmDelete) {

    return;

  }


  this.productService
    .deleteProduct(
      product.productId
    )
    .subscribe({

      next: (response) => {

        console.log(
          'Delete response:',
          response
        );

        alert(
          'Product deleted successfully.'
        );

        this.getSellerProducts(this.Registrationid);

      },

      error: (error) => {

        console.error(
          'Delete product error:',
          error
        );

        alert(
          'Unable to delete product.'
        );

      }

    });

}


  // ==========================================
  // LOGOUT
  // ==========================================

  logout(): void {

    localStorage.clear();

    this.router.navigate([
      '/login'
    ]);

  }

}
