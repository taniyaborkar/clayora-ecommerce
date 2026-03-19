package com.clayora.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
public class CheckoutRequest {

    @NotEmpty(message = "Cart must contain at least one item")
    @Valid
    private List<CheckoutItemRequest> items;

    private String couponCode;   // nullable — no coupon applied if blank/null
}
