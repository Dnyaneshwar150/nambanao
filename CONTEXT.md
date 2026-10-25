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
nomust be a City Category of that City. A Business's name, City, Category and address (address
line, Locality, pincode) are fixed once it is listed, so one listing can't be moved from shop
to shop; its Owner can change the rest. A Business is never deleted by its Owner. Names need
not be unique, even within one Ranking. In Real Estate, a Business is one project (not the builder or agency behind it), so a
builder with four projects lists four Businesses. A Business is live as soon as it is listed,
with no approval step.
_Avoid_: Entity, listing, shop, vendor

**Business Page**:
A Business's own public page (its Logo, Gallery and other details), opened by clicking its card
in a Ranking or Business Search. It is for visitors and is never editable, even by its Owner;
the Owner sees the same layout, editable, only from that Business in My Businesses.
_Avoid_: Profile, detail page, listing page

**Logo**:
The one picture that stands for a Business wherever it appears: on its card and at the head of
its Business Page. Optional; a Business without one shows the first letter of its name instead.
Only its Owner sets, replaces or removes it, from that Business in My Businesses. A Logo is not
a Photo: it is never part of the Gallery and doesn't count toward its limit.
_Avoid_: Avatar, profile picture, display picture, DP

**Photo**:
A picture an Owner uploads to one of their Businesses. Visible to everyone as part of that
Business's Gallery.
_Avoid_: Image, media, asset, attachment

**Gallery**:
The Photos of one Business, oldest first, shown on its Business Page. Only its Owner adds Photos
to it or removes them, from that Business in My Businesses. A Gallery holds a limited number of
Photos.
_Avoid_: Media, album, images

**My Businesses**:
The page where a logged-in Owner sees the Businesses they hold.
_Avoid_: My listings, dashboard

**Locality**:
The neighbourhood within a City where a Business sits (e.g. "Koregaon Park" in Pune). Shown
next to the Business's name in its Ranking, so same-named Businesses (e.g. two branches of a
chain) can be told apart.
_Avoid_: Area, location, zone

**Owner**:
The person who lists and manages Businesses, identified only by their Owner Phone. An Owner
can hold many Businesses, or none yet (proving a phone makes someone an Owner even before they
list); each Business has exactly one Owner, which never changes. Owners are the only people who
log in.
_Avoid_: User, account, vendor, merchant, seller, client

**Owner Phone**:
The mobile number an Owner proved by OTP; it is who the Owner is. It never changes, and every
Business it lists belongs to that Owner.
_Avoid_: Verified number, login number, account phone

**Contact Phone**:
The number shown on a Business for customers to call. Entered on the Business, may differ from
its Owner Phone (e.g. a shop landline), and needs no OTP.
_Avoid_: Business phone, form phone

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
makes no claim that a higher Business is better. Each Ranking has its own public page, which
shows every Position's Bid Total and ends with one open Position inviting a Bid. A City's
all-Category list and a Category's cross-City list are not Rankings: they are ordered by Bid
Total too, but show no Positions or prices.
_Avoid_: Listing, results, listing page, search results, best-of

**Position**:
One numbered place (#1, #2, …) in a Ranking, held by a Business with a Bid Total above zero.
Positions are ordered by Bid Total, highest first; on equal totals, whichever Business reached
its total first stays ahead, so matching a total puts you below it and only beating it moves you
up. The place after the last holder is shown as open, taken by any Bid.
_Avoid_: Slot, spot, rank (as a noun for the place)

**Bid**:
One payment an Owner makes for one of their Businesses, of any amount from ₹1. A Bid only
counts once paid; it is never refunded. Made from the Claim rank button on a Ranking, which
charges only the difference between the Business's Bid Total and the total it is aiming for.
_Avoid_: Claim, boost, promotion, top up, payment (for the domain idea)

**Bid Total**:
The sum of a Business's paid Bids: the only thing that decides its Position. It never expires
and never goes down, so e.g. with #1 at ₹101 and #2 at ₹99, a new Business bidding ₹100 takes
#2 and the ₹99 one drops to #3.
_Avoid_: Score, balance, amount spent

**Business Search**:
A cross-City, cross-Category text query that returns Businesses whose name or description
matches the query. Distinct from a Ranking: results are not ordered by Position and carry no
Position number. Accessed via a dedicated Search Results page (not a Ranking page).
_Avoid_: Global search results, search ranking

### Audience

**Visitor**:
Anyone browsing the public site, known only anonymously and never by name or phone. An Owner
browsing the site is a Visitor too; their views are kept, not discarded, so they can be told
apart later.
_Avoid_: User, guest, viewer, traffic

**Page View**:
One Visitor opening any page of the public site, whether by loading it or by moving to it from
another page. Merely hovering near or scrolling past a link to it is not a Page View.
_Avoid_: Hit, impression, visit

**Live Visitor**:
A Visitor who has had a Page View in the last 5 minutes.
_Avoid_: Online user, active user, concurrent user

**Visitor Counts**:
The three numbers shown in the site header: all Visitors since counting began, Visitors today
(the Indian calendar day), and Live Visitors. Each Visitor counts once per number, however many
Page Views they have.
_Avoid_: Traffic stats, analytics, hits
