import React from 'react'
import { Route, Routes } from 'react-router-dom'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import VerifyEmail from './pages/VerifyEmail'
import ForgotPassword from './pages/ForgotPassword'
import AccountDetails from './pages/AccountDetails'
import CreateClient from './pages/CreateClient'
import MyClients from './pages/MyClients'
import Client from './pages/Client'
import Developers from './pages/Developers'
import OAuthLogin from './pages/OauthLogin'
import AuthToken from './AuthToken'
import UnderMaintenance from './pages/UnderMaintenance'

const App = () => {
  return (
    <div>
      <Routes>
        <Route path="/" element={<Home/>}/>
        <Route path="/login" element={<Login/>}/>
        <Route path="/register" element={<Register/>}/>
        <Route path="/verify" element={<VerifyEmail/>}/>
        <Route path="/forgot-password" element={<ForgotPassword/>}/>
        <Route path="/account" element={<AccountDetails/>}/>

        {/* Developer routes -> Under Maintenance */}
        <Route path="/developer/client/create" element={<UnderMaintenance/>}/>
        <Route path="/developer/clients/my" element={<UnderMaintenance/>}/>
        <Route path="/developer/clients/:id" element={<UnderMaintenance/>}/>
        <Route path="/developers" element={<UnderMaintenance/>}/>

        {/* Test Developer routes -> Actual Components */}
        <Route path="/test/developer/client/create" element={<CreateClient/>}/>
        <Route path="/test/developer/clients/my" element={<MyClients/>}/>
        <Route path="/test/developer/clients/:id" element={<Client/>}/>
        <Route path="/test/developers" element={<Developers/>}/>

        <Route path="/oauth/authorize" element={<OAuthLogin/>}/>
        <Route path="/auth/token" element={<AuthToken/>}/>
      </Routes>
    </div>
  )
}

export default App
