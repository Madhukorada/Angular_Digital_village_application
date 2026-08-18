import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import { Prodcutservice } from '../services/prodcutservice';
import { Orderservice } from '../services/orderservice';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-customerdashboard',
  imports: [FormsModule,DatePipe],
  templateUrl: './customerdashboard.html',
  styleUrl: './customerdashboard.scss',
})
export class Customerdashboard implements OnInit {


  customerRegistrationId: number = 0;

  userName: string | null = null;

  currentScreen: string = 'shops';


  shops: any[] = [];

  filteredShops: any[] = [];

  shopSearchText: string = '';

  selectedShop: any = null;


  products: any[] = [];

  sellerRegistrationId: number = 0;

  cart: any[] = [];

  totalAmount: number = 0;

  orders: any[] = [];

  constructor(
    private productService: Prodcutservice,
    private orderService: Orderservice,
    private cdr: ChangeDetectorRef,
    private router: Router
  ) {}

  ngOnInit(): void {

    const registrationId =
      localStorage.getItem('registrationId');

    if (registrationId) {

      this.customerRegistrationId =
        Number(registrationId);

    }
   this.userName=localStorage.getItem('username');
    this.getShops();
    this.getOrders();

  }
  showShopsScreen(): void {

    this.currentScreen = 'shops';

    this.getShops();

  }


  showCartScreen(): void {

    this.currentScreen = 'cart';

    this.calculateTotal();

  }


  showOrdersScreen(): void {

    this.currentScreen = 'orders';

    this.getOrders();

  }


  showProfileScreen(): void {

    this.currentScreen = 'profile';

  }

  getShops(): void {

    this.productService.getshops()
      .subscribe({

        next: (response) => {

          console.log('Shops:', response);

          this.shops = response;

          this.filteredShops = response;

          this.cdr.detectChanges();

        },

        error: (error) => {

          console.error(
            'Get shops error:',
            error
          );

        }

      });

  }


  searchShops(): void {

    const search =
      this.shopSearchText
        .trim()
        .toLowerCase();


    if (!search) {

      this.filteredShops =
        this.shops;

      return;

    }


    this.filteredShops =
      this.shops.filter(shop =>

        shop.shopName
          ?.toLowerCase()
          .includes(search)

        ||

        shop.villageName
          ?.toLowerCase()
          .includes(search)

      );

  }

  selectShop(shop: any): void {

    this.selectedShop = shop;

    this.sellerRegistrationId =
      Number(shop.registrationId);

    console.log(
      'Selected Seller:',
      this.sellerRegistrationId
    );

    this.currentScreen = 'products';

    this.getProducts();

  }

  getProducts(): void {

    if (!this.sellerRegistrationId) {

      console.error(
        'Seller RegistrationId not found'
      );

      return;

    }


    this.productService
      .getProductsbyid(this.sellerRegistrationId)
      .subscribe({

        next: (response) => {

          console.log(
            'Seller Products:',
            response
          );

          this.products = response;

          this.cdr.detectChanges();

        },

        error: (error) => {

          console.error(
            'Get products error:',
            error
          );

        }

      });

  }
  backToShops(): void {

    this.currentScreen = 'shops';

    this.products = [];

    this.selectedShop = null;

    this.sellerRegistrationId = 0;

  }

  addToCart(product: any): void {

    const existingProduct =
      this.cart.find(
        x => x.productId === product.productId
      );


    if (existingProduct) {

      existingProduct.quantity++;

    }
    else {

      this.cart.push({

        productId:
          product.productId,

        productName:
          product.productName,

        productPrice:
          product.productPrice,

        productDiscount:
          product.productDiscount ?? 0,

        productImageUrl:
          product.productImageUrl,

        productUnitValue:
          product.productUnitValue,

        productUnit:
          product.productUnit,

        quantity: 1

      });

    }


    this.calculateTotal();

    // Optional notification
    console.log(
      `${product.productName} added to cart`
    );

  }

  increaseQuantity(item: any): void {

    item.quantity++;

    this.calculateTotal();

  }

  decreaseQuantity(item: any): void {

    if (item.quantity > 1) {

      item.quantity--;

    }
    else {

      this.removeFromCart(item);

      return;

    }


    this.calculateTotal();

  }

  removeFromCart(item: any): void {

    this.cart =
      this.cart.filter(
        x =>
          x.productId !==
          item.productId
      );


    this.calculateTotal();

  }
  calculateTotal(): void {

    this.totalAmount = 0;


    this.cart.forEach(item => {

      const price =
        Number(item.productPrice);


      const discount =
        Number(
          item.productDiscount ?? 0
        );


      const discountedPrice =
        price -
        (
          price *
          discount /
          100
        );


      this.totalAmount +=
        discountedPrice *
        item.quantity;

    });

  }

  getCartCount(): number {

    return this.cart.reduce(
      (total, item) =>
        total + item.quantity,
      0
    );

  }

  getDiscountedPrice(
    product: any
  ): number {

    const price =
      Number(product.productPrice);


    const discount =
      Number(
        product.productDiscount ?? 0
      );


    return price -
      (
        price *
        discount /
        100
      );

  }


  

  placeOrder(): void {

    if (this.cart.length === 0) {

      alert(
        'Please add products to cart.'
      );

      return;

    }


    if (!this.customerRegistrationId) {

      alert(
        'Customer registration ID not found.'
      );

      return;

    }


    const confirmOrder =
      confirm(
        `Total Amount: ₹${this.totalAmount.toFixed(2)}\n\n` +
        `Payment Method: Cash on Delivery\n\n` +
        `Do you want to place the order?`
      );


    if (!confirmOrder) {

      return;

    }


    const request = {

      registrationId:
        this.customerRegistrationId,

      items:
        this.cart.map(item => ({

          productId:
            item.productId,

          quantity:
            item.quantity

        }))

    };


    this.orderService
      .placeOrder(request)
      .subscribe({

        next: (response) => {

          console.log(
            'Order response:',
            response
          );


          alert(
            `Order placed successfully!\n\n` +
            `Total Amount: ₹${this.totalAmount.toFixed(2)}\n` +
            `Payment: Cash on Delivery`
          );


          // Clear cart
          this.cart = [];

          this.totalAmount = 0;

          // Go to orders
          this.showOrdersScreen();

          this.cdr.detectChanges();

        },


        error: (error) => {

          console.error(
            'Place order error:',
            error
          );

          alert(
            'Unable to place the order.'
          );

        }

      });

  }


  getOrders(): void {

    if (!this.customerRegistrationId) {
      return;
    }
    
    this.orderService
      .getUserOrders(this.customerRegistrationId)
      .subscribe({
    
        next: (response) => {
          this.orders = response;
          this.cdr.detectChanges();
        },
    
        error: (error) => {
          console.error(error);
        }
    
      });

  }


  logout(): void {

    localStorage.clear();

    this.router.navigate(['/login']);

  }

}