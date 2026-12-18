import {test,expect} from '@playwright/test';
test('home loads',async({page})=>{await page.goto('/');await expect(page.getByRole('heading',{level:1})).toContainText('night');});
test('owner needs login',async({page})=>{await page.goto('/owner');await expect(page).toHaveURL(/account/);});
test('buy with cash on delivery',async({page})=>{
 await page.goto('/product/candle-01');await page.getByRole('button',{name:'Add to cart'}).click();
 await page.goto('/cart');await page.getByRole('button',{name:'Proceed'}).click();
 for(const [n,v] of [['Full name','Test'],['Email','t@example.com'],['Phone','9999999999'],['Flat, house or room number','12'],['Street, area or next block','Main Road'],['City','Dehradun'],['State','Uttarakhand'],['PIN code','248001']])await page.getByLabel(n).fill(v);
 await page.getByRole('button',{name:'Continue to payment'}).click();await page.getByLabel('Cash on delivery').check();
 await page.getByRole('button',{name:'Place order'}).click();await expect(page.getByText('Order placed')).toBeVisible();
});
