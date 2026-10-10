# Nambanao

City-specific local business discovery: offline businesses are listed and ranked per city so
people can find them.

## Language

### Places

**State**:
An Indian state that groups Cities. A unit in its own right, so rankings and bids can later be
scoped to a whole state.
_Avoid_: Region, province

**City**:
A city Nambanao operates in, belonging to exactly one State. City names are only unique within
a State.
_Avoid_: Location, area, market

### Catalogue

**Category**:
An admin-curated type of business (e.g. "Restaurants & Cafes"), shared by all Cities, flat with
no sub-categories. A retired Category is deactivated, never deleted.
_Avoid_: Type, vertical, industry, sub-category

**City Category**:
A Category that has been switched on in a particular City. A City only shows its City
Categories; the same Category can be on in Pune and off in Nagpur.
_Avoid_: City-specific category, local category

**Business**:
One physical location listed by an owner, in exactly one City and exactly one Category, which
must be a City Category of that City. A Business's name is fixed once it is listed.
_Avoid_: Entity, listing, shop, vendor

### Discovery

**Ranking**:
The numbered Positions in one City Category (e.g. Restaurants & Cafes in Pune), #1 first. Every
place in a Ranking is paid for: a Business appears in it only by holding a Position. Nambanao
makes no claim that a higher Business is better. Each Ranking has its own public page.
_Avoid_: Listing, results, listing page, search results, best-of

**Position**:
One numbered place (#1, #2, …) in a Ranking, which a Business holds only by bidding for it. A
Position nobody holds is shown as open, inviting a bid.
_Avoid_: Slot, spot, rank (as a noun for the place)
