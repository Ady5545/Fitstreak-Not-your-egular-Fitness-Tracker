# Dash Shop · implementation and mobile plan

1. Keep the shop in Coach. Open from the XP summary, return to the same scroll position and focus the opener. Leave the rest of the site and its default header mascot untouched.
2. Offer the original outfit and four alternate skins, plus a removable accessory slot with four choices. Preview each pairing on Dash before purchase. Show owned, equipped, price or XP shortfall. One explicit purchase equips the item. Re-equipping owned items is free.
3. Use Rust compiled to WebAssembly for catalog, selection, preview pairing, unlock validation, wallet and phone layout decisions. Embed the compiled module locally. React connects native buttons and the existing SVG mascot. Never send logs or balances to a server.
4. Derive spendable XP from existing lifetime XP minus permanent purchases. Keep levels independent. After a correction, keep owned items and clamp available XP at zero until earnings catch up. Use a separate versioned local storage key and serialize competing purchases. Never report success on failed writes.
5. Design for thumbs. Keep a large preview, price and action in view. Use at least 44px targets, two columns on narrow phones, a separate preview column in short landscape, safe areas and a contained scrolling catalog. Support keyboard, Escape, both themes and reduced motion. Animate preview swaps, unlocks and equipping without blocking actions.
6. Test free previews, insufficient funds, duplicate purchases, combinations, reloads, removing gear, stale balances and denied storage. Verify at 320×568, 390×844, landscape and desktop. Recheck the six tracker workflows before release.

## Rebuilding

Run sh shop/build.sh with rustc, the wasm32-unknown-unknown target and Node installed. The generated module is committed so npm ci and npm run build also work without Rust. Run rustc --test shop/shop.rs -o /tmp/shop-tests && /tmp/shop-tests for the Rust tests.
