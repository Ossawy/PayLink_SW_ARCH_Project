# How to work in a module

Each folder is one module with one owner. `app.module.js` already lists all of them, so work only in your own folder.

| Path | What goes there |
| --- | --- |
| `index.js` | The NestJS module. Other modules import only this file |
| `domain/` | Business rules, without NestJS, HTTP or SQL |
| `application/` | Use cases that connect the rules, the database and other modules |
| `adapters/` | Controllers, SQL repositories and HTTP clients |

Create the last three when you add their first file.

## Decorators: three rules

We use plain JavaScript with Babel. These mistakes **build without an error, and fail only when the app runs**.

**1 and 2.** Never put a decorator inside a parameter list. Use `@Dependencies` for a constructor and `@Bind` for a method:

```js
@Controller('inquiries')
@Dependencies(InquiryService) // not: constructor(@Inject(...) service)
export class InquiryController {
  constructor(service) {
    this.service = service;
  }

  @Post()
  @ApiBody({ type: CreateInquiryDto })
  @Bind(validBody(CreateInquiryDto)) // not: create(@Body() dto)
  create(dto) {
    return this.service.create(dto);
  }
}
```

**3.** Always give `@ApiProperty` a type. Without it, `/docs` stops working for everyone:

```js
export class CreateInquiryDto {
  @ApiProperty({ type: String }) // not: @ApiProperty()
  @IsUUID()
  serviceId;
}
```

## Use another module

The interfaces are in `src/shared/contracts/ports.js`. The owner provides and exports the token:

```js
@Module({
  providers: [{ provide: WALLET_PORT, useClass: WalletService }],
  exports: [WALLET_PORT],
})
export class AccountsWalletModule {}
```

The user imports that module and asks for the token:

```js
@Module({ imports: [AccountsWalletModule], providers: [PaymentService] })
export class PaymentProcessingModule {}

@Dependencies(WALLET_PORT)
export class PaymentService {}
```

Until the real one is merged, provide the fake in your own module: `{ provide: WALLET_PORT, useFactory: () => new FakeWalletPort() }`.

## Errors

Throw `new DomainError(ERROR_KINDS.RULE_VIOLATION, 'INSUFFICIENT_FUNDS', 'There is not enough money in the wallet.')`. The error filter sends the right HTTP status and the shared error body.
