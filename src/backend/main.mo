import Map "mo:core/Map";
import Float "mo:core/Float";
import Array "mo:core/Array";
import Iter "mo:core/Iter";
import Char "mo:core/Char";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import Text "mo:core/Text";
import Time "mo:core/Time";
import VarArray "mo:core/VarArray";
import Int "mo:core/Int";
import Nat "mo:core/Nat";
import Order "mo:core/Order";
import Auth "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";
import List "mo:core/List";

actor {
  type CarProfile = {
    vin : Text;
    make : Text;
    model : Text;
    year : Nat;
    color : Text;
    engine : Text;
    trim : Text;
  };

  module CarProfile {
    public func compare(a : CarProfile, b : CarProfile) : Order.Order {
      Text.compare(a.vin, b.vin);
    };
  };

  type Part = {
    id : Text;
    name : Text;
    category : Category;
    partType : PartType;
    price : Float;
    installTimeHours : Float;
    laborCostEstimate : Float;
    description : Text;
    compatibleMakes : [Text];
    isNewArrival : Bool;
    isOnSale : Bool;
    salePrice : ?Float;
    imageKey : Text;
  };

  module Part {
    public func compare(a : Part, b : Part) : Order.Order {
      Text.compare(a.id, b.id);
    };
  };

  type Category = {
    #bumper;
    #wheels;
    #brakes;
    #exhaust;
    #suspension;
    #interior;
    #lighting;
    #engine;
    #other;
  };

  type PartType = {
    #replacement;
    #upgrade;
  };

  type CartItem = {
    partId : Text;
    quantity : Nat;
  };

  module CartItem {
    public func compare(a : CartItem, b : CartItem) : Order.Order {
      Text.compare(a.partId, b.partId);
    };
  };

  type ServiceBooking = {
    id : Nat;
    user : Principal;
    cartSnapshot : [CartItem];
    pickupAddress : Text;
    estimatedDays : Nat;
    status : BookingStatus;
    createdAt : Time.Time;
    totalPartsPrice : Float;
    totalLaborEstimate : Float;
  };

  module ServiceBooking {
    public func compare(a : ServiceBooking, b : ServiceBooking) : Order.Order {
      Float.compare(a.totalPartsPrice, b.totalPartsPrice);
    };
  };

  type BookingStatus = {
    #pending;
    #confirmed;
    #inProgress;
    #completed;
    #cancelled;
  };

  public type UserProfile = {
    name : Text;
  };

  let accessControlState = Auth.initState();
  include MixinAuthorization(accessControlState);

  let carts = Map.empty<Principal, List.List<CartItem>>();
  let parts = Map.empty<Text, Part>();
  let serviceBookings = Map.empty<Principal, List.List<ServiceBooking>>();
  let userProfiles = Map.empty<Principal, UserProfile>();
  var nextBookingId = 0;

  let vinMapping = Map.fromIter<Text, CarProfile>(
    [(
      "1FTFW1EF5EKF25665",
      {
        vin = "1FTFW1EF5EKF25665";
        make = "Ford";
        model = "F-150";
        year = 2014;
        color = "Blue";
        engine = "5.0L V8";
        trim = "Lariat";
      },
    )].values()
  );

  func generateCarProfileFromVin(vin : Text) : CarProfile {
    let len = vin.size();
    let chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    let charArray = chars.toArray();
    let makeIndex = len % charArray.size();
    let modelIndex = (len + 3) % charArray.size();

    {
      vin;
      make = Text.fromArray([charArray[makeIndex]]);
      model = Text.fromArray([charArray[modelIndex]]);
      year = 2000 + (len % 30);
      color = "Unknown";
      engine = "Unknown";
      trim = "Standard";
    };
  };

  func seedParts() {
    let seededParts : [Part] = [
      {
        id = "P-001";
        name = "Front Bumper";
        category = #bumper;
        partType = #replacement;
        price = 350.0;
        installTimeHours = 1.5;
        laborCostEstimate = 120.0;
        description = "Durable plastic front bumper compatible with sedans and SUVs";
        compatibleMakes = ["Toyota", "Honda", "Ford"];
        isNewArrival = false;
        isOnSale = true;
        salePrice = ?299.99;
        imageKey = "front_bumper";
      },
      {
        id = "P-002";
        name = "Performance Wheels";
        category = #wheels;
        partType = #upgrade;
        price = 1400.0;
        installTimeHours = 2.0;
        laborCostEstimate = 200.0;
        description = "Set of 4 lightweight forged wheels in 18 inch size";
        compatibleMakes = ["BMW", "Mercedes", "Audi"];
        isNewArrival = true;
        isOnSale = false;
        salePrice = null;
        imageKey = "performance_wheels";
      },
      {
        id = "P-003";
        name = "Ceramic Brake Kit";
        category = #brakes;
        partType = #upgrade;
        price = 650.0;
        installTimeHours = 2.5;
        laborCostEstimate = 150.0;
        description = "High-performance ceramic brake pads and rotors for better stopping power";
        compatibleMakes = ["Toyota", "Honda", "Ford"];
        isNewArrival = true;
        isOnSale = false;
        salePrice = null;
        imageKey = "ceramic_brake_kit";
      },
      {
        id = "P-004";
        name = "Chrome Exhaust Tip";
        category = #exhaust;
        partType = #upgrade;
        price = 100.0;
        installTimeHours = 0.5;
        laborCostEstimate = 50.0;
        description = "Polished dual exhaust tip for improved aesthetics";
        compatibleMakes = ["Honda", "Toyota", "Chevrolet"];
        isNewArrival = false;
        isOnSale = true;
        salePrice = ?89.99;
        imageKey = "chrome_exhaust_tip";
      },
      {
        id = "P-005";
        name = "Heavy Duty Suspension Kit";
        category = #suspension;
        partType = #upgrade;
        price = 850.0;
        installTimeHours = 3.5;
        laborCostEstimate = 300.0;
        description = "Complete suspension kit for improved handling and durability";
        compatibleMakes = ["Ford", "Toyota", "Honda"];
        isNewArrival = true;
        isOnSale = false;
        salePrice = null;
        imageKey = "heavy_duty_suspension";
      },
      {
        id = "P-006";
        name = "Leather Seats";
        category = #interior;
        partType = #upgrade;
        price = 1200.0;
        installTimeHours = 4.0;
        laborCostEstimate = 350.0;
        description = "Premium tan leather full seat replacement for improved comfort";
        compatibleMakes = ["BMW", "Mercedes", "Audi"];
        isNewArrival = false;
        isOnSale = false;
        salePrice = null;
        imageKey = "luxury_leather_seats";
      },
      {
        id = "P-007";
        name = "LED Headlight Set";
        category = #lighting;
        partType = #upgrade;
        price = 300.0;
        installTimeHours = 1.0;
        laborCostEstimate = 80.0;
        description = "Bright white LED headlight set for sedans and SUVs";
        compatibleMakes = ["Honda", "Toyota", "Ford"];
        isNewArrival = true;
        isOnSale = false;
        salePrice = null;
        imageKey = "led_headlight_set";
      },
      {
        id = "P-008";
        name = "Cold Air Intake";
        category = #engine;
        partType = #upgrade;
        price = 320.0;
        installTimeHours = 1.8;
        laborCostEstimate = 130.0;
        description = "High flow cold air intake system for increased horsepower";
        compatibleMakes = ["Chevrolet", "Ford", "Honda"];
        isNewArrival = true;
        isOnSale = false;
        salePrice = null;
        imageKey = "sport_cold_air_intake";
      },
      {
        id = "P-009";
        name = "Standard Oil Filter";
        category = #engine;
        partType = #replacement;
        price = 15.0;
        installTimeHours = 0.25;
        laborCostEstimate = 15.0;
        description = "Basic oil filter replacement for routine maintenance";
        compatibleMakes = ["Toyota", "Honda", "Ford"];
        isNewArrival = false;
        isOnSale = false;
        salePrice = null;
        imageKey = "oil_filter";
      },
      {
        id = "P-010";
        name = "Replacement Shock Absorber";
        category = #suspension;
        partType = #replacement;
        price = 180.0;
        installTimeHours = 1.2;
        laborCostEstimate = 75.0;
        description = "Standard front or rear shock absorber replacement";
        compatibleMakes = ["Toyota", "Honda", "Ford"];
        isNewArrival = false;
        isOnSale = true;
        salePrice = ?159.99;
        imageKey = "shock_absorber";
      },
      {
        id = "P-011";
        name = "All-Season Tires (Set of 4)";
        category = #wheels;
        partType = #replacement;
        price = 440.0;
        installTimeHours = 1.8;
        laborCostEstimate = 100.0;
        description = "Set of 4 durable all-season tires in various sizes";
        compatibleMakes = ["Honda", "Toyota", "Ford"];
        isNewArrival = true;
        isOnSale = false;
        salePrice = null;
        imageKey = "all_season_tires";
      },
      {
        id = "P-012";
        name = "Hydraulic Brake System";
        category = #brakes;
        partType = #replacement;
        price = 480.0;
        installTimeHours = 2.7;
        laborCostEstimate = 160.0;
        description = "Complete front and rear hydraulic brake system replacement";
        compatibleMakes = ["Toyota", "Honda", "Ford"];
        isNewArrival = false;
        isOnSale = false;
        salePrice = null;
        imageKey = "hydraulic_brake_system";
      },
      {
        id = "P-013";
        name = "Carbon Fiber Spoiler";
        category = #other;
        partType = #upgrade;
        price = 350.0;
        installTimeHours = 1.5;
        laborCostEstimate = 110.0;
        description = "Premium carbon fiber rear spoiler for improved aerodynamics";
        compatibleMakes = ["BMW", "Mercedes", "Audi"];
        isNewArrival = true;
        isOnSale = false;
        salePrice = null;
        imageKey = "carbon_fiber_spoiler";
      },
      {
        id = "P-014";
        name = "Heated Seat Kit";
        category = #interior;
        partType = #upgrade;
        price = 200.0;
        installTimeHours = 2.5;
        laborCostEstimate = 180.0;
        description = "Universal heated seat upgrade for enhanced winter comfort";
        compatibleMakes = ["Honda", "Toyota", "Ford"];
        isNewArrival = true;
        isOnSale = false;
        salePrice = null;
        imageKey = "heated_seat_kit";
      },
      {
        id = "P-015";
        name = "Custom Floor Mats";
        category = #interior;
        partType = #upgrade;
        price = 90.0;
        installTimeHours = 0.25;
        laborCostEstimate = 10.0;
        description = "Custom-fit all-weather floor mats with optional logo";
        compatibleMakes = ["BMW", "Mercedes", "Toyota"];
        isNewArrival = false;
        isOnSale = true;
        salePrice = ?75.99;
        imageKey = "custom_floor_mats";
      },
      {
        id = "P-016";
        name = "Fuel Efficient Exhaust System";
        category = #exhaust;
        partType = #upgrade;
        price = 600.0;
        installTimeHours = 3.2;
        laborCostEstimate = 250.0;
        description = "Maximize fuel savings and performance with premium exhaust";
        compatibleMakes = ["Toyota", "Honda", "Ford"];
        isNewArrival = true;
        isOnSale = false;
        salePrice = null;
        imageKey = "fuel_efficient_exhaust_system";
      },
      {
        id = "P-017";
        name = "Anti-Lock Brake System";
        category = #brakes;
        partType = #upgrade;
        price = 780.0;
        installTimeHours = 3.8;
        laborCostEstimate = 320.0;
        description = "Upgrade to electronic anti-lock braking for added safety";
        compatibleMakes = ["Toyota", "Honda", "Ford"];
        isNewArrival = true;
        isOnSale = false;
        salePrice = null;
        imageKey = "anti_lock_brake";
      },
      {
        id = "P-018";
        name = "High-Performance Spark Plugs";
        category = #engine;
        partType = #upgrade;
        price = 75.0;
        installTimeHours = 0.75;
        laborCostEstimate = 45.0;
        description = "Increase power and fuel efficiency with premium spark plugs";
        compatibleMakes = ["Honda", "Toyota", "Chevrolet"];
        isNewArrival = false;
        isOnSale = true;
        salePrice = ?65.99;
        imageKey = "spark_plugs";
      },
      {
        id = "P-019";
        name = "Universal Backup Camera";
        category = #other;
        partType = #upgrade;
        price = 160.0;
        installTimeHours = 1.8;
        laborCostEstimate = 130.0;
        description = "Easy to install backup camera compatible with most vehicles";
        compatibleMakes = ["Honda", "Toyota", "Ford"];
        isNewArrival = true;
        isOnSale = false;
        salePrice = null;
        imageKey = "backup_camera";
      },
      {
        id = "P-020";
        name = "Cargo Roof Rack";
        category = #other;
        partType = #upgrade;
        price = 230.0;
        installTimeHours = 2.2;
        laborCostEstimate = 180.0;
        description = "Sturdy aluminum roof rack for added cargo storage";
        compatibleMakes = ["Honda", "Toyota", "Ford"];
        isNewArrival = false;
        isOnSale = true;
        salePrice = ?199.00;
        imageKey = "cargo_roof_rack";
      },
    ];

    let seededPartsIter = seededParts.values();
    for (part in seededPartsIter) {
      parts.add(part.id, part);
    };
  };

  seedParts();

  // User Profile Management
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (Auth.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not Auth.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (Auth.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // VIN / Car Lookup - Public access (guests allowed)
  public query ({ caller }) func getCarProfile(vin : Text) : async CarProfile {
    switch (vinMapping.get(vin)) {
      case (?profile) { profile };
      case (null) { generateCarProfileFromVin(vin) };
    };
  };

  // Parts Catalog - Public access (guests allowed)
  public query ({ caller }) func getAllParts() : async [Part] {
    parts.values().toArray().sort();
  };

  public query ({ caller }) func searchPartsByCategory(category : Category) : async [Part] {
    parts.values().toArray().filter(
      func(part) {
        part.category == category;
      }
    ).sort();
  };

  public query ({ caller }) func searchPartsByType(partType : PartType) : async [Part] {
    parts.values().toArray().filter(
      func(part) {
        part.partType == partType;
      }
    ).sort();
  };

  // Cart Management - User only
  public query ({ caller }) func getCart() : async [CartItem] {
    if (not (Auth.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view cart");
    };
    switch (carts.get(caller)) {
      case (?cart) { cart.toArray().sort() };
      case (null) { [] };
    };
  };

  public shared ({ caller }) func addToCart(cartItem : CartItem) : async () {
    if (not (Auth.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can add to cart");
    };
    switch (parts.get(cartItem.partId)) {
      case (null) { Runtime.trap("Part does not exist") };
      case (?_) {
        let cart = switch (carts.get(caller)) {
          case (null) { List.empty<CartItem>() };
          case (?existingCart) { existingCart };
        };
        cart.add(cartItem);
        carts.add(caller, cart);
      };
    };
  };

  public shared ({ caller }) func removeFromCart(partId : Text) : async () {
    if (not (Auth.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can remove from cart");
    };
    switch (carts.get(caller)) {
      case (null) { Runtime.trap("Cart does not exist") };
      case (?cart) {
        let filteredCartIter = cart.values().filter(
          func(cartItem) {
            cartItem.partId != partId;
          }
        );
        carts.add(caller, List.fromIter<CartItem>(filteredCartIter));
      };
    };
  };

  // Service Booking - User only
  public shared ({ caller }) func createServiceBooking(pickupAddress : Text) : async Int {
    if (not (Auth.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create bookings");
    };

    let cart = switch (carts.get(caller)) {
      case (null) { List.empty<CartItem>() };
      case (?existingCart) { existingCart };
    };

    var totalPartsPrice = 0.0;
    var totalLaborEstimate = 0.0;
    var totalInstallTime = 0.0;

    for (cartItem in cart.values()) {
      switch (parts.get(cartItem.partId)) {
        case (null) {};
        case (?part) {
          let price = switch (part.salePrice) {
            case (null) { part.price };
            case (?sale) { sale };
          };
          totalPartsPrice += price * cartItem.quantity.toFloat();
          totalLaborEstimate += part.laborCostEstimate * cartItem.quantity.toFloat();
          totalInstallTime += part.installTimeHours * cartItem.quantity.toFloat();
        };
      };
    };

    let booking : ServiceBooking = {
      id = nextBookingId;
      user = caller;
      cartSnapshot = cart.toArray().sort();
      pickupAddress;
      estimatedDays = if (totalInstallTime == 0.0) {
        1;
      } else {
        (totalInstallTime / 8.0).toInt().toNat() + 1;
      };
      status = #pending;
      createdAt = Time.now();
      totalPartsPrice;
      totalLaborEstimate;
    };

    let userBookings = switch (serviceBookings.get(caller)) {
      case (null) { List.empty<ServiceBooking>() };
      case (?existingBookings) { existingBookings };
    };

    userBookings.add(booking);
    serviceBookings.add(caller, userBookings);
    nextBookingId += 1;
    booking.id.toInt();
  };

  public query ({ caller }) func getUserBookings() : async [ServiceBooking] {
    if (not (Auth.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view bookings");
    };
    switch (serviceBookings.get(caller)) {
      case (null) { [] };
      case (?bookings) { bookings.toArray().sort() };
    };
  };

  public shared ({ caller }) func cancelBooking(bookingId : Nat) : async () {
    if (not (Auth.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can cancel bookings");
    };

    switch (serviceBookings.get(caller)) {
      case (null) { Runtime.trap("No bookings found") };
      case (?bookings) {
        var found = false;
        let updatedBookings = List.empty<ServiceBooking>();

        for (booking in bookings.values()) {
          if (booking.id == bookingId) {
            found := true;
            if (booking.status == #cancelled) {
              Runtime.trap("Booking already cancelled");
            };
            if (booking.status == #completed) {
              Runtime.trap("Cannot cancel completed booking");
            };
            let cancelledBooking = {
              id = booking.id;
              user = booking.user;
              cartSnapshot = booking.cartSnapshot;
              pickupAddress = booking.pickupAddress;
              estimatedDays = booking.estimatedDays;
              status = #cancelled;
              createdAt = booking.createdAt;
              totalPartsPrice = booking.totalPartsPrice;
              totalLaborEstimate = booking.totalLaborEstimate;
            };
            updatedBookings.add(cancelledBooking);
          } else {
            updatedBookings.add(booking);
          };
        };

        if (not found) {
          Runtime.trap("Booking not found");
        };

        serviceBookings.add(caller, updatedBookings);
      };
    };
  };

  public query ({ caller }) func getBookingById(bookingId : Nat) : async ServiceBooking {
    if (not (Auth.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view bookings");
    };

    switch (serviceBookings.get(caller)) {
      case (null) { Runtime.trap("No bookings found") };
      case (?bookings) {
        for (booking in bookings.values()) {
          if (booking.id == bookingId) {
            return booking;
          };
        };
        Runtime.trap("Booking not found");
      };
    };
  };

  // Cart Calculation Functions - User only
  public query ({ caller }) func calculateTotalPrice() : async Float {
    if (not (Auth.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can calculate cart totals");
    };

    let cart = switch (carts.get(caller)) {
      case (null) { List.empty<CartItem>() };
      case (?existingCart) { existingCart };
    };

    cart.values().foldLeft(
      0.0,
      func(total, cartItem) {
        switch (parts.get(cartItem.partId)) {
          case (null) { total };
          case (?part) {
            let price = switch (part.salePrice) {
              case (null) { part.price };
              case (?sale) { sale };
            };
            total + (price * cartItem.quantity.toFloat());
          };
        };
      },
    );
  };

  public query ({ caller }) func calculateTotalLaborEstimate() : async Float {
    if (not (Auth.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can calculate cart totals");
    };

    let cart = switch (carts.get(caller)) {
      case (null) { List.empty<CartItem>() };
      case (?existingCart) { existingCart };
    };

    cart.values().foldLeft(
      0.0,
      func(total, cartItem) {
        switch (parts.get(cartItem.partId)) {
          case (null) { total };
          case (?part) { total + (part.laborCostEstimate * cartItem.quantity.toFloat()) };
        };
      },
    );
  };

  public query ({ caller }) func calculateTotalInstallTime() : async Float {
    if (not (Auth.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can calculate cart totals");
    };

    let cart = switch (carts.get(caller)) {
      case (null) { List.empty<CartItem>() };
      case (?existingCart) { existingCart };
    };

    cart.values().foldLeft(
      0.0,
      func(total, cartItem) {
        switch (parts.get(cartItem.partId)) {
          case (null) { total };
          case (?part) { total + (part.installTimeHours * cartItem.quantity.toFloat()) };
        };
      },
    );
  };

  public query ({ caller }) func calculateEstimatedDays() : async Nat {
    if (not (Auth.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can calculate cart totals");
    };

    let cart = switch (carts.get(caller)) {
      case (null) { List.empty<CartItem>() };
      case (?existingCart) { existingCart };
    };

    var installTime = 0.0;
    for (cartItem in cart.values()) {
      switch (parts.get(cartItem.partId)) {
        case (null) {};
        case (?part) { installTime += part.installTimeHours * cartItem.quantity.toFloat() };
      };
    };

    if (installTime == 0.0) {
      1;
    } else {
      (installTime / 8.0).toInt().toNat() + 1;
    };
  };
};
