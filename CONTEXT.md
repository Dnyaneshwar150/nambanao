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
a State. A City can be deactivated; an inactive City is hidden from the site entirely, with no
"coming soon" state.
_Avoid_: Location, area, market

### Catalogue

**Category**:
An admin-curated type of business (e.g. "Restaurants & Cafes"), shared by all Cities, flat with
no sub-categories. A retired Category is deactivated, never deleted. A Category only appears on
the site where it is a City Category of an active City; one switched on nowhere is hidden.
New Cities and Categories arrive with a release (each with its icon); after that, they are
only ever switched on and off, never created ad hoc.
_Avoid_: Type, vertical, industry, sub-category

**City Category**:
A Category that has been switched on in a particular City. A City only shows its City
Categories; the same Category can be on in Pune and off in Nagpur.
_Avoid_: City-specific category, local category

**Business**:
One physical location listed by an owner, in exactly one City and exactly one Category, which
must be a City Category of that City. A Business's name and Category are fixed once it is
listed; names need not be unique, even within one Ranking. In Real Estate, a Business is one project (not the builder or agency behind it), so a
builder with four projects lists four Businesses. A Business is live as soon as it is listed,
with no approval step. It has no page of its own: people only ever see it as a row in its
Ranking.
_Avoid_: Entity, listing, shop, vendor

**Locality**:
The neighbourhood within a City where a Business sits (e.g. "Koregaon Park" in Pune). Shown
next to the Business's name in its Ranking, so same-named Businesses (e.g. two branches of a
chain) can be told apart.
_Avoid_: Area, location, zone

**Owner**:
The person who lists and manages Businesses. An Owner can hold many Businesses; each Business
has exactly one Owner.
_Avoid_: Vendor, merchant, seller, client

**Category Details**:
The facts about a Business that only make sense for its Category (e.g. a restaurant's cuisine,
a hotel's star rating, a real estate project's BHK options). Its shape is set by the Category,
mostly optional, and only ever displayed, never filtered or sorted on. Fields are only
ever added, never removed or made required, so older Businesses stay valid. Facts every
Business has (address, phone, opening hours, …) are not Category Details.
_Avoid_: Attributes, metadata, specs, extra fields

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

**Business Search**:
A cross-City, cross-Category text query that returns Businesses whose name or description
matches the query. Distinct from a Ranking: results are not ordered by Position and carry no
Position number. Accessed via a dedicated Search Results page (not a Ranking page).
_Avoid_: Global search results, search ranking
