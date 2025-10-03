import { Calendar, Home, Inbox, Search, Settings, UserCheck, AudioWaveform, Command, List } from "lucide-react"

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarSeparator,
  SidebarRail,
  SidebarFooter,
} from "@/components/ui/sidebar"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { useSidebar } from "@/components/ui/sidebar"
import { TeamSwitcher } from "@/components/team-switcher"
import { NavUser } from "@/components/nav-user"
import { Link, useLocation } from "react-router-dom"
import { useAuth } from "@/contexts/AuthContext"

// Menu commonMenu.
const commonMenu = [
  {
    title: "Dashboard",
    url: "/dashboard",
    id: "dashboard",
    icon: Home,
  },
  {
    title: "Analytics",
    url: "/analytics",
    id: "analytics",
    icon: Inbox,
  },
]
const servicesMenu = [
  {
    title: "Sales Dashboard",
    url: "/salesDashboard",
    id: "sales_dashboard",
    icon: Calendar,
    children: [
      {
        title: "List Enquiry",
        url: "/listEnquiry",
        id: "list_enquiry",
        icon: List,
      },
      {
        title: "Rate Confirmation",
        url: "/rateConfirmation",
        id: "rate_confirmation",
        icon: List,
      },
      {
        title: "Order Confirmation",
        url: "/orderConfirmation",
        id: "order_confirmation",
        icon: List,
      },
    ],
  },
  {
    title: "Traffic Dashboard",
    url: "/trafficDashboard",
    id: "traffic_dashboard",
    icon: Search,
    children: [
      {
        title: "Vehicle Sourcing",
        url: "/vehicleSourcing",
        id: "vehicle_sourcing",
        icon: List,
      },
      {
        title: "Vehicle Assignment",
        url: "/vehicleAssignment",
        id: "vehicle_assignment",
        icon: List,
      },
      {
        title: "Loading Memo",
        url: "/loadingMemo",
        id: "loading_memo",
        icon: List,
      },
    ],
  },
  {
    title: "Operations Dashboard",
    url: "/operationsDashboard",
    id: "operations_dashboard",
    icon: Search,
    children: [
      {
        title: "Generate LR",
        url: "/generateLR",
        id: "generate_lr",
        icon: List,
      },
      {
        title: "Delivery EPOD",
        url: "/deliveryEPOD",
        id: "delivery_epod",
        icon: List,
      },
      {
        title: "Original POD",
        url: "/originalPOD",
        id: "original_pod",
        icon: List,
      },
    ],
  },
  {
    title: "Finance Dashboard",
    url: "/financeDashboard",
    id: "finance_dashboard",
    icon: Search,
    children: [
      {
        title: "Customer Billing",
        url: "/customerBilling",
        id: "customer_billing",
        icon: List,
      },
      {
        title: "Customer Ledger",
        url: "/customerLedger",
        id: "customer_ledger",
        icon: List,
      },
      {
        title: "Vendor Ledger",
        url: "/vendorLedger",
        id: "vendor_ledger",
        icon: List,
      },
      {
        title: "Vendor Balance",
        url: "/vendorBalance",
        id: "vendor_balance",
        icon: List,
      },
      {
        title: "Vendor Advance",
        url: "/vendorAdvance",
        id: "vendor_advance",
        icon: List,
      },
    ],
  },
  {
    title: "Photo Without Library",
    url: "/list-enquiry",
    icon: List,
  },
  {
    title: "Photo With Library",
    url: "/traffic-source",
    icon: Settings,
  },
]

const mastersMenu = [
  {
    title: "All Masters",
    url: "/mastersDashboard",
    id: "masters_dashboard",
    icon: Settings,
    children: [
      {
        title: "Master Vender",
        url: "/masterVendor",
        id: "master_vendor",
        icon: List,
      },
      {
        title: "Vendor Group",
        url: "/vendorGroup",
        id: "vendor_group",
        icon: List,
      },
      {
        title: "Product",
        url: "/product",
        id: "product",
        icon: List,
      },
      {
        title: "Product Category",
        url: "/productCategory",
        id: "product_category",
        icon: List,
      },
      {
        title: "Branch",
        url: "/branch",
        id: "branch",
        icon: List,
      },
      {
        title: "Route",
        url: "/route",
        id: "route",
        icon: List,
      },
      {
        title: "City",
        url: "/city",
        id: "city",
        icon: List,
      },
      {
        title: "User",
        url: "/user",
        id: "user",
        icon: List,
      },
      {
        title: "User Role",
        url: "/userRole",
        id: "user_role",
        icon: List,
      },
    ],
  },
]

const teams = [
  {
    name: "Role 1",
    logo: UserCheck,
    plan: "Enterprise",
  },
  {
    name: "role2.",
    logo: AudioWaveform,
    plan: "Startup",
  },
  {
    name: "role3.",
    logo: Command,
    plan: "Free",
  },
]

const footer_data = {
  user: {
    name: "Trizip",
    email: "trizip@trizip.in",
    avatar: "https://avatars.githubusercontent.com/u/123456789?v=4",
  },
}

// Helper component to conditionally render tooltips
function MenuItemWithTooltip({ item, isCollapsed, isMobile, setOpenMobile }) {
  const location = useLocation()
  const isActive = location.pathname === item.url

  const handleClick = () => {
    // Close sidebar on mobile when menu item is clicked
    if (isMobile) {
      setOpenMobile(false)
    }
  }

  // Don't show tooltips on mobile, only when collapsed on desktop
  if (isCollapsed && !isMobile) {
    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <SidebarMenuButton asChild isActive={isActive}>
            <Link to={item.url} onClick={handleClick}>
              <item.icon />
              <span>{item.title}</span>
            </Link>
          </SidebarMenuButton>
        </TooltipTrigger>
        <TooltipContent side="right">
          <p>{item.title}</p>
        </TooltipContent>
      </Tooltip>
    )
  }

  return (
    <SidebarMenuButton asChild isActive={isActive}>
      <Link to={item.url} onClick={handleClick}>
        <item.icon />
        <span>{item.title}</span>
      </Link>
    </SidebarMenuButton>
  )
}

export function AppSidebar() {
  const { state, isMobile, setOpenMobile } = useSidebar()
  const isCollapsed = state === "collapsed"
  const { getAvailableDashboardCategories, hasPageAccess } = useAuth()

  // Filter menus based on user permissions
  const availableCategories = getAvailableDashboardCategories()
  
  // Filter common menu (dashboard, analytics)
  const filteredCommonMenu = commonMenu.filter(item => 
    availableCategories.includes(item.id)
  )
  
  // Filter services menu based on dashboard categories
  const filteredServicesMenu = servicesMenu.filter(item => 
    availableCategories.includes(item.id)
  )
  
  // Filter masters menu
  const filteredMastersMenu = mastersMenu.filter(item => 
    availableCategories.includes(item.id)
  )

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
      <TeamSwitcher teams={teams} />
      </SidebarHeader>
      <SidebarSeparator />
      <SidebarContent>
        {/* application */}
        {filteredCommonMenu.length > 0 && (
          <SidebarGroup>
            <SidebarGroupLabel>Application</SidebarGroupLabel>
            <SidebarGroupContent>
               <SidebarMenu>
                 {filteredCommonMenu.map((item) => (
                   <SidebarMenuItem key={item.title}>
                     <MenuItemWithTooltip 
                       item={item} 
                       isCollapsed={isCollapsed} 
                       isMobile={isMobile}
                       setOpenMobile={setOpenMobile}
                     />
                   </SidebarMenuItem>
                 ))}
               </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}
        {/* services */}
        {filteredServicesMenu.length > 0 && (
          <SidebarGroup>
            <SidebarGroupLabel>Services</SidebarGroupLabel>
            <SidebarGroupContent>
               <SidebarMenu>
                 {filteredServicesMenu.map((item) => (
                   <SidebarMenuItem key={item.title}>
                     <MenuItemWithTooltip 
                       item={item} 
                       isCollapsed={isCollapsed} 
                       isMobile={isMobile}
                       setOpenMobile={setOpenMobile}
                     />
                   </SidebarMenuItem>
                 ))}
               </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}
        {/* masters */}
        {filteredMastersMenu.length > 0 && (
          <SidebarGroup>
            <SidebarGroupLabel>Masters</SidebarGroupLabel>
            <SidebarGroupContent>
               <SidebarMenu>
                 {filteredMastersMenu.map((item) => (
                   <SidebarMenuItem key={item.title}>
                     <MenuItemWithTooltip 
                       item={item} 
                       isCollapsed={isCollapsed} 
                       isMobile={isMobile}
                       setOpenMobile={setOpenMobile}
                     />
                   </SidebarMenuItem>
                 ))}
               </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={footer_data.user} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}