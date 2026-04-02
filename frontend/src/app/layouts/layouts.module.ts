import { NgModule } from '@angular/core';
import { SharedModule } from '../shared/shared.module';
import { CustomerLayoutComponent } from './customer-layout/customer-layout.component';
import { AdminLayoutComponent } from './admin-layout/admin-layout.component';

@NgModule({
  declarations: [CustomerLayoutComponent, AdminLayoutComponent],
  imports: [SharedModule],
  exports: [CustomerLayoutComponent, AdminLayoutComponent],
})
export class LayoutsModule {}